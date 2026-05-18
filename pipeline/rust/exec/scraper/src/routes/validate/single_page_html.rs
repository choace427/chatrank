use axum::{
    extract::Query,
    response::{IntoResponse, Json},
    http::StatusCode,
};
use serde::{Deserialize, Serialize};
use std::sync::Arc;
use crate::parsers::html::HtmlDocument;
use crate::controllers::fetch::fetch_html::fetch_html;
use crate::validators::{run_all_validators, ValidatorConfig, ValidationResponse, Validation};

#[derive(Deserialize)]
pub struct SinglePageQuery {
    url: String,
}

#[derive(Serialize)]
pub struct ValidationResult {
    url: String,
    validations: Vec<Validation>,
    metrics: ValidationMetrics,
}

#[derive(Serialize)]
pub struct ValidationMetrics {
    status: u16,
    duration_ms: u64,
    redirect_count: usize,
    content_type: Option<String>,
    content_length: Option<usize>,
}

pub async fn validate_single_page_get(query: Query<SinglePageQuery>) -> impl IntoResponse {
    let url = &query.url;
    
    match fetch_html(url).await {
        Ok(html_response) => {
            match HtmlDocument::parse(&html_response.html) {
                Ok(doc) => {
                    // Create validator config
                    let config = Arc::new(ValidatorConfig {
                        sitemap_urls: vec![url.clone()],
                        base_url: get_base_url(url),
                    });
                    
                    let validation_response = ValidationResponse { doc, metrics: html_response.metrics.clone() };
                    let results = run_all_validators(&validation_response, url, config);
                    
                    // Create response
                    let result = ValidationResult {
                        url: url.clone(),
                        validations: results.validations,
                        metrics: ValidationMetrics {
                            status: html_response.metrics.status,
                            duration_ms: html_response.metrics.duration.as_millis() as u64,
                            redirect_count: html_response.metrics.redirect_count,
                            content_type: html_response.metrics.content_type,
                            content_length: html_response.metrics.content_length,
                        },
                    };
                    
                    (StatusCode::OK, Json(result))
                },
                Err(e) => {
                    let error_message = format!("Failed to parse HTML: {}", e);
                    (StatusCode::BAD_REQUEST, Json(create_error_result(url, &error_message)))
                }
            }
        },
        Err(e) => {
            let error_message = format!("Failed to fetch URL: {}", e);
            (StatusCode::BAD_REQUEST, Json(create_error_result(url, &error_message)))
        }
    }
}

/// Helper function to create an error result
fn create_error_result(url: &str, error_message: &str) -> ValidationResult {
    ValidationResult {
        url: url.to_string(),
        validations: vec![Validation::new(
            crate::validators::ValidationRule::FetchError(error_message.to_string()),
            error_message.to_string(),
            url.to_string(),
            String::new(),
        )],
        metrics: ValidationMetrics {
            status: 0,
            duration_ms: 0,
            redirect_count: 0,
            content_type: None,
            content_length: None,
        },
    }
}

/// Helper function to extract the base URL
fn get_base_url(url: &str) -> String {
    if let Ok(parsed_url) = url::Url::parse(url) {
        format!("{}//{}", parsed_url.scheme(), parsed_url.host_str().unwrap_or(""))
    } else {
        url.to_string()
    }
}
