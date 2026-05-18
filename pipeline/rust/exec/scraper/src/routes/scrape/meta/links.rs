use axum::{
    extract::Query,
    response::{IntoResponse, Response, Json},
    http::StatusCode,
};
use serde::Deserialize;
use crate::controllers::fetch::fetch_html::fetch_html;
use crate::controllers::meta::links;

#[derive(Deserialize)]
pub struct MetaLinksQuery {
    url: String,
}

pub async fn scrape_meta_links_get(query: Query<MetaLinksQuery>) -> Response {
    // Access the URL as a reference
    let url = &query.url;
    
    // Fetch HTML content from the URL
    let html_result = fetch_html(url).await;
    
    match html_result {
        Ok(html_response) => {
            // Extract links from the HTML content
            match links::extract_links(&html_response.html, Some(url)) {
                Ok(page_links) => {
                    // Return the links as JSON
                    (StatusCode::OK, Json(page_links)).into_response()
                },
                Err(err) => {
                    // Error extracting links
                    (StatusCode::INTERNAL_SERVER_ERROR, format!("Error extracting links: {}", err)).into_response()
                }
            }
        },
        Err(err) => {
            // Error fetching HTML
            (StatusCode::BAD_REQUEST, format!("Error fetching URL: {}", err)).into_response()
        }
    }
}

