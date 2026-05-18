use axum::{
    extract::Query,
    response::{IntoResponse, Response},
    http::StatusCode,
};
use serde::Deserialize;
use crate::controllers::fetch::fetch_html::fetch_html;
use crate::controllers::markdown;

#[derive(Deserialize)]
pub struct MarkdownScrapeQuery {
    url: String,
}

pub async fn scrape_markdown_raw_get(query: Query<MarkdownScrapeQuery>) -> Response {
    // Access the URL as a reference
    let url = &query.url;
    
    // Fetch HTML content from the URL
    let html_result = fetch_html(url).await;
    
    match html_result {
        Ok(html_response) => {
            // Convert HTML to Markdown, ignoring script and style tags
            let skip_tags = Some(vec!["script", "style"]);
            match markdown::html_to_markdown_with_options(&html_response.html, skip_tags) {
                Ok(markdown_content) => {
                    // Return the markdown content
                    (StatusCode::OK, markdown_content).into_response()
                },
                Err(err) => {
                    // Error converting HTML to Markdown
                    (StatusCode::INTERNAL_SERVER_ERROR, format!("Error converting to Markdown: {}", err)).into_response()
                }
            }
        },
        Err(err) => {
            // Error fetching HTML
            (StatusCode::BAD_REQUEST, format!("Error fetching URL: {}", err)).into_response()
        }
    }
}
