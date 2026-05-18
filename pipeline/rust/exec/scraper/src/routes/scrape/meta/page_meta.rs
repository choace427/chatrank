use axum::{
    extract::Query,
    response::{IntoResponse, Response, Json},
    http::StatusCode,
};
use serde::Deserialize;
use crate::controllers::fetch::fetch_html::fetch_html;
use crate::controllers::meta::page_meta;

#[derive(Deserialize)]
pub struct PageMetaQuery {
    url: String,
}

pub async fn scrape_page_meta_get(query: Query<PageMetaQuery>) -> Response {
    // Access the URL as a reference
    let url = &query.url;
    
    // Fetch HTML content from the URL
    let html_result = fetch_html(url).await;
    
    match html_result {
        Ok(html_response) => {
            // Extract page metadata from the HTML content
            match page_meta::extract_page_metadata(&html_response.html) {
                Ok(metadata) => {
                    // Return the metadata as JSON
                    (StatusCode::OK, Json(metadata)).into_response()
                },
                Err(err) => {
                    // Error extracting metadata
                    (StatusCode::INTERNAL_SERVER_ERROR, format!("Error extracting page metadata: {}", err)).into_response()
                }
            }
        },
        Err(err) => {
            // Error fetching HTML
            (StatusCode::BAD_REQUEST, format!("Error fetching URL: {}", err)).into_response()
        }
    }
}
