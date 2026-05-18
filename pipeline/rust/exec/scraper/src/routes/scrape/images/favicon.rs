use axum::{
    extract::Query,
    response::{IntoResponse, Response},
    http::{StatusCode, header},
};
use serde::Deserialize;
use url::Url;
use crate::controllers::fetch::fetch_html::{
    fetch_html,
};
use crate::controllers::fetch::fetch_binary::{fetch_binary, BinaryResponse};
use crate::controllers::meta::page_meta;

#[derive(Deserialize)]
pub struct FaviconQuery {
    url: String,
}

pub async fn scrape_favicon_get(query: Query<FaviconQuery>) -> Response {
    // Access the URL as a reference
    let url = &query.url;
    
    // Try to get favicon from metadata first
    if let Some(favicon_url) = get_favicon_from_metadata(url).await {
        if let Ok(binary_response) = fetch_binary(&favicon_url).await {
            return create_image_response(binary_response.data, binary_response.content_type);
        }
    }
    
    // If metadata approach failed, try common favicon locations
    if let Some(binary_response) = try_common_favicon_locations(url).await {
        return create_image_response(binary_response.data, binary_response.content_type);
    }
    
    // If all attempts failed
    (StatusCode::NOT_FOUND, "Favicon not found").into_response()
}

/// Try to extract favicon URL from page metadata
async fn get_favicon_from_metadata(url: &str) -> Option<String> {
    // Fetch HTML content
    let html_result = fetch_html(url).await;
    if html_result.is_err() {
        return None;
    }
    
    // Parse metadata
    let html_response = html_result.unwrap();
    let metadata_result = page_meta::extract_page_metadata(&html_response.html);
    if metadata_result.is_err() {
        return None;
    }
    
    let metadata = metadata_result.unwrap();
    
    // Check for favicon in metadata (in order of preference)
    if let Some(favicon) = metadata.icons.favicon {
        return resolve_url(url, &favicon);
    }
    
    if let Some(apple_icon) = metadata.icons.apple_touch_icon {
        return resolve_url(url, &apple_icon);
    }
    
    // Check other icons
    for icon in metadata.icons.icons.clone() {
        // Prefer smaller icons for favicon (typically 16x16, 32x32, or 64x64)
        if let Some(sizes) = &icon.sizes {
            if sizes.contains("16") || sizes.contains("32") || sizes.contains("64") {
                return resolve_url(url, &icon.href);
            }
        }
    }
    
    // If we have any icon, use the first one
    if !metadata.icons.icons.clone().is_empty() {
        return resolve_url(url, &metadata.icons.icons[0].href);
    }
    
    None
}

/// Try common favicon locations
async fn try_common_favicon_locations(url: &str) -> Option<BinaryResponse> {
    // Parse the URL to get the base domain
    let parsed_url = match Url::parse(url) {
        Ok(parsed) => parsed,
        Err(_) => return None,
    };
    
    // Get the base URL (scheme + host)
    let base_url = format!("{}//{}", parsed_url.scheme(), parsed_url.host_str().unwrap_or(""));
    
    // Common favicon locations to try
    let favicon_paths = [
        "favicon.ico",
        "favicon.png",
        "favicon.svg",
        "assets/favicon.ico",
        "assets/images/favicon.ico",
        "static/favicon.ico",
        "static/images/favicon.ico",
        "images/favicon.ico",
    ];
    
    // Try each location
    for path in favicon_paths {
        let favicon_url = format!("{}/{}", base_url, path);
        if let Ok(binary_response) = fetch_binary(&favicon_url).await {
            return Some(binary_response);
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
