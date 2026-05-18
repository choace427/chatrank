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
pub struct IconQuery {
    url: String,
    #[serde(rename = "min-width")]
    min_width: Option<u32>,
    #[serde(rename = "min-height")]
    min_height: Option<u32>,
}

pub async fn scrape_icon_get(query: Query<IconQuery>) -> Response {
    // Access the URL as a reference
    let url = &query.url;
    let min_width = query.min_width.unwrap_or(0);
    let min_height = query.min_height.unwrap_or(0);
    
    // Try to get icon from metadata
    if let Some((icon_url, _width, _height)) = get_best_icon_from_metadata(url, min_width, min_height).await {
        if let Ok(binary_response) = fetch_binary(&icon_url).await {
            return create_image_response(binary_response.data, binary_response.content_type);
        }
    }
    
    // If metadata approach failed, try common icon locations
    if let Some((data, content_type)) = try_common_icon_locations(url).await {
        return create_image_response(data, content_type);
    }
    
    // If all attempts failed
    (StatusCode::NOT_FOUND, "Suitable icon not found").into_response()
}

/// Try to extract best icon URL from page metadata based on minimum dimensions
async fn get_best_icon_from_metadata(url: &str, min_width: u32, min_height: u32) -> Option<(String, u32, u32)> {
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
    
    // Collect all icons with their dimensions
    let mut icon_candidates: Vec<(String, u32, u32)> = Vec::new();
    
    // Process all icons from metadata
    for icon in metadata.icons.icons.clone() {
        if let Some(sizes) = &icon.sizes {
            // Parse sizes like "16x16" or "32x32 64x64"
            for size_str in sizes.split_whitespace() {
                if let Some((width_str, height_str)) = size_str.split_once('x') {
                    if let (Ok(width), Ok(height)) = (width_str.parse::<u32>(), height_str.parse::<u32>()) {
                        if let Some(resolved_url) = resolve_url(url, &icon.href) {
                            icon_candidates.push((resolved_url, width, height));
                        }
                    }
                }
            }
        } else {
            // If no size specified, add with 0,0 dimensions (lowest priority)
            if let Some(resolved_url) = resolve_url(url, &icon.href) {
                icon_candidates.push((resolved_url, 0, 0));
            }
        }
    }
    
    // Add Apple touch icon if available
    if let Some(apple_icon) = metadata.icons.apple_touch_icon.clone() {
        // Apple touch icons are typically 180x180 if not specified
        if let Some(resolved_url) = resolve_url(url, &apple_icon) {
            icon_candidates.push((resolved_url, 180, 180));
        }
    }
    
    // Add favicon if available
    if let Some(favicon) = metadata.icons.favicon.clone() {
        // Standard favicons are typically 32x32 if not specified
        if let Some(resolved_url) = resolve_url(url, &favicon) {
            icon_candidates.push((resolved_url, 32, 32));
        }
    }
    
    // Add Open Graph image if available
    if let Some(og_image) = metadata.open_graph.image.clone() {
        let mut width = 1200;  // Default OG image width if not specified
        let mut height = 630;  // Default OG image height if not specified
        
        if let Some(w) = metadata.open_graph.image_width.clone() {
            if let Ok(w_parsed) = w.parse::<u32>() {
                width = w_parsed;
            }
        }
        
        if let Some(h) = metadata.open_graph.image_height.clone() {
            if let Ok(h_parsed) = h.parse::<u32>() {
                height = h_parsed;
            }
        }
        
        if let Some(resolved_url) = resolve_url(url, &og_image) {
            icon_candidates.push((resolved_url, width, height));
        }
    }
    
    // Add Twitter image if available
    if let Some(twitter_image) = metadata.twitter_card.image.clone() {
        // Twitter cards are typically 1200x628 if not specified
        if let Some(resolved_url) = resolve_url(url, &twitter_image) {
            icon_candidates.push((resolved_url, 1200, 628));
        }
    }
    
    // Filter icons that meet minimum dimensions
    let suitable_icons: Vec<(String, u32, u32)> = icon_candidates
        .clone()
        .into_iter()
        .filter(|(_url, width, height)| *width >= min_width && *height >= min_height)
        .collect();
    
    if suitable_icons.is_empty() {
        return None;
    }
    
    // Find the closest match (smallest icon that meets requirements)
    suitable_icons
        .into_iter()
        .min_by_key(|(_url, width, height)| width * height)
        .or_else(|| {
            // If no suitable icon found, return the largest available
            icon_candidates
                .into_iter()
                .max_by_key(|(_url, width, height)| width * height)
        })
}

/// Try common icon locations
async fn try_common_icon_locations(url: &str) -> Option<(Vec<u8>, String)> {
    // Parse the URL to get the base domain
    let parsed_url = match Url::parse(url) {
        Ok(parsed) => parsed,
        Err(_) => return None,
    };
    
    // Get the base URL (scheme + host)
    let base_url = format!("{}//{}", parsed_url.scheme(), parsed_url.host_str().unwrap_or(""));
    
    // Common icon locations to try
    let icon_paths = [
        "apple-touch-icon.png",
        "apple-touch-icon-precomposed.png",
        "icon.png",
        "logo.png",
        "assets/images/logo.png",
        "static/images/logo.png",
        "images/logo.png",
    ];
    
    // Try each location
    for path in icon_paths.iter() {
        let icon_url = format!("{}/{}", base_url, path);
        if let Ok(result) = fetch_binary(&icon_url).await {
            return Some((result.data, result.content_type));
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
