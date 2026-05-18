use axum::{
    extract::Query,
    response::{IntoResponse, Response},
    http::{StatusCode, header},
};
use serde::Deserialize;
use url::Url;
use crate::controllers::fetch::fetch_html::fetch_html;
use crate::controllers::fetch::fetch_binary::fetch_binary;
use crate::controllers::meta::page_meta;

#[derive(Deserialize)]
pub struct CardQuery {
    url: String,
    #[serde(rename = "fallback")]
    fallback: Option<bool>,
}

pub async fn scrape_card_get(query: Query<CardQuery>) -> Response {
    // Access the URL as a reference
    let url = &query.url;
    let allow_fallback = query.fallback.unwrap_or(true);
    
    // Try to get card image from metadata
    if let Some(card_url) = get_card_image_from_metadata(url, allow_fallback).await {
        if let Ok(binary_response) = fetch_binary(&card_url).await {
            return create_image_response(binary_response.data, binary_response.content_type);
        }
    }
    
    // If all attempts failed
    (StatusCode::NOT_FOUND, "Card image not found").into_response()
}

/// Try to extract card image URL from page metadata
async fn get_card_image_from_metadata(url: &str, allow_fallback: bool) -> Option<String> {
    // Fetch HTML content
    let html_result = fetch_html(url).await;
    if html_result.is_err() {
        return None;
    }
    
    // Parse metadata
    let html = html_result.unwrap();
    let metadata_result = page_meta::extract_page_metadata(&html.html);
    if metadata_result.is_err() {
        return None;
    }
    
    let metadata = metadata_result.unwrap();
    
    // Priority order for card images:
    // 1. Twitter card image (large)
    // 2. Open Graph image
    // 3. Any other large image from the page
    
    // Check Twitter card image first
    if let Some(twitter_image) = metadata.twitter_card.image {
        // Twitter cards are typically landscape and optimized for previews
        return resolve_url(url, &twitter_image);
    }
    
    // If no Twitter card, try Open Graph image
    if let Some(og_image) = metadata.open_graph.image {
        // Check if we have dimensions and it's landscape-oriented
        let is_landscape = match (&metadata.open_graph.image_width, &metadata.open_graph.image_height) {
            (Some(w), Some(h)) => {
                if let (Ok(width), Ok(height)) = (w.parse::<u32>(), h.parse::<u32>()) {
                    width > height
                } else {
                    true // Assume landscape if parsing fails
                }
            },
            _ => true // Assume landscape if dimensions not provided
        };
        
        if is_landscape {
            return resolve_url(url, &og_image);
        }
    }
    
    // If fallbacks are allowed, try other sources
    if allow_fallback {
        // Try common metadata image
        if let Some(common_image) = metadata.common.image {
            return resolve_url(url, &common_image);
        }
        
        // Try any icon with large dimensions
        for icon in metadata.icons.icons {
            if let Some(sizes) = &icon.sizes {
                // Look for larger icons (at least 192x192)
                for size_str in sizes.split_whitespace() {
                    if let Some((width_str, height_str)) = size_str.split_once('x') {
                        if let (Ok(width), Ok(height)) = (width_str.parse::<u32>(), height_str.parse::<u32>()) {
                            if width >= 192 && height >= 192 {
                                return resolve_url(url, &icon.href);
                            }
                        }
                    }
                }
            }
        }
        
        // Try Apple touch icon as last resort
        if let Some(apple_icon) = metadata.icons.apple_touch_icon {
            return resolve_url(url, &apple_icon);
        }
    }
    
    None
}

/// Helper to resolve relative URLs
fn resolve_url(base_url: &str, relative_url: &str) -> Option<String> {
    // If it's already absolute, return as is
    if relative_url.starts_with("http://") || relative_url.starts_with("https://") {
        return Some(relative_url.to_string());
    }
    
    // Parse the base URL
    let parsed_base = match Url::parse(base_url) {
        Ok(url) => url,
        Err(_) => return None,
    };
    
    // Join with the relative URL
    match parsed_base.join(relative_url) {
        Ok(absolute_url) => Some(absolute_url.to_string()),
        Err(_) => None,
    }
}

/// Create an image response with proper headers
fn create_image_response(image_data: Vec<u8>, content_type: String) -> Response {
    Response::builder()
        .status(StatusCode::OK)
        .header(header::CONTENT_TYPE, content_type)
        .header(header::CACHE_CONTROL, "public, max-age=86400") // Cache for 24 hours
        .body(axum::body::Body::from(image_data))
        .unwrap()
        .into_response()
}
