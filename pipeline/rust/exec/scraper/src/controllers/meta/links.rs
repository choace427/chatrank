use crate::parsers::html::HtmlDocument;
use serde::{Deserialize, Serialize};
use scraper::Selector;
use url::Url;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Link {
    pub href: String,
    pub text: String,
    pub is_internal: bool,
    pub is_relative: bool,
    pub element_type: String, // "a", "link", "script", "img", etc.
    pub attributes: std::collections::HashMap<String, String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PageLinks {
    pub base_url: Option<String>,
    pub links: Vec<Link>,
}

/// Extracts all links from HTML content
/// 
/// # Arguments
/// 
/// * `html` - Raw HTML content to parse
/// * `base_url` - Optional base URL for resolving relative links
/// 
/// # Returns
/// 
/// * `Result<PageLinks, String>` - Extracted links or error message
pub fn extract_links(html: &str, base_url: Option<&str>) -> Result<PageLinks, String> {
    // Parse HTML document
    let document = HtmlDocument::parse(html)
        .map_err(|e| format!("Failed to parse HTML: {}", e))?;
    
    let mut links = Vec::new();
    
    // Extract <a> links
    extract_a_links(&document, &mut links)?;
    
    // Extract <link> elements
    extract_link_elements(&document, &mut links)?;
    
    // Extract <img> src attributes
    extract_img_sources(&document, &mut links)?;
    
    // Extract <script> src attributes
    extract_script_sources(&document, &mut links)?;
    
    // Process links with base URL if provided
    if let Some(base) = base_url {
        process_links_with_base_url(&mut links, base);
    }
    
    Ok(PageLinks {
        base_url: base_url.map(String::from),
        links,
    })
}

/// Extract links from <a> elements
fn extract_a_links(document: &HtmlDocument, links: &mut Vec<Link>) -> Result<(), String> {
    let selector = Selector::parse("a[href]").map_err(|e| format!("Invalid selector: {}", e))?;
    
    for element in document.document.select(&selector) {
        if let Some(href) = element.value().attr("href") {
            let text = element.text().collect::<Vec<_>>().join("").trim().to_string();
            
            // Collect all attributes
            let mut attributes = std::collections::HashMap::new();
            for attr in element.value().attrs() {
                attributes.insert(attr.0.to_string(), attr.1.to_string());
            }
            
            let is_relative = !href.starts_with("http://") && !href.starts_with("https://") && !href.starts_with("//");
            
            links.push(Link {
                href: href.to_string(),
                text,
                is_internal: is_relative || href.starts_with('#'),
                is_relative,
                element_type: "a".to_string(),
                attributes,
            });
        }
    }
    
    Ok(())
}

/// Extract links from <link> elements
fn extract_link_elements(document: &HtmlDocument, links: &mut Vec<Link>) -> Result<(), String> {
    let selector = Selector::parse("link[href]").map_err(|e| format!("Invalid selector: {}", e))?;
    
    for element in document.document.select(&selector) {
        if let Some(href) = element.value().attr("href") {
            // Collect all attributes
            let mut attributes = std::collections::HashMap::new();
            for attr in element.value().attrs() {
                attributes.insert(attr.0.to_string(), attr.1.to_string());
            }
            
            let is_relative = !href.starts_with("http://") && !href.starts_with("https://") && !href.starts_with("//");
            
            links.push(Link {
                href: href.to_string(),
                text: "".to_string(),
                is_internal: is_relative,
                is_relative,
                element_type: "link".to_string(),
                attributes,
            });
        }
    }
    
    Ok(())
}

/// Extract sources from <img> elements
fn extract_img_sources(document: &HtmlDocument, links: &mut Vec<Link>) -> Result<(), String> {
    let selector = Selector::parse("img[src]").map_err(|e| format!("Invalid selector: {}", e))?;
    
    for element in document.document.select(&selector) {
        if let Some(src) = element.value().attr("src") {
            // Collect all attributes
            let mut attributes = std::collections::HashMap::new();
            for attr in element.value().attrs() {
                attributes.insert(attr.0.to_string(), attr.1.to_string());
            }
            
            let is_relative = !src.starts_with("http://") && !src.starts_with("https://") && !src.starts_with("//") && !src.starts_with("data:");
            
            links.push(Link {
                href: src.to_string(),
                text: element.value().attr("alt").unwrap_or("").to_string(),
                is_internal: is_relative,
                is_relative,
                element_type: "img".to_string(),
                attributes,
            });
        }
    }
    
    Ok(())
}

/// Extract sources from <script> elements
fn extract_script_sources(document: &HtmlDocument, links: &mut Vec<Link>) -> Result<(), String> {
    let selector = Selector::parse("script[src]").map_err(|e| format!("Invalid selector: {}", e))?;
    
    for element in document.document.select(&selector) {
        if let Some(src) = element.value().attr("src") {
            // Collect all attributes
            let mut attributes = std::collections::HashMap::new();
            for attr in element.value().attrs() {
                attributes.insert(attr.0.to_string(), attr.1.to_string());
            }
            
            let is_relative = !src.starts_with("http://") && !src.starts_with("https://") && !src.starts_with("//");
            
            links.push(Link {
                href: src.to_string(),
                text: "".to_string(),
                is_internal: is_relative,
                is_relative,
                element_type: "script".to_string(),
                attributes,
            });
        }
    }
    
    Ok(())
}

/// Process links with base URL to resolve relative URLs
fn process_links_with_base_url(links: &mut Vec<Link>, base_url: &str) {
    if let Ok(base) = Url::parse(base_url) {
        for link in links.iter_mut() {
            if link.is_relative {
                if let Ok(absolute_url) = base.join(&link.href) {
                    link.href = absolute_url.to_string();
                    link.is_relative = false;
                    
                    // Check if it's still internal (same domain)
                    if let (Some(base_domain), Some(link_domain)) = (base.domain(), absolute_url.domain()) {
                        link.is_internal = link_domain.ends_with(base_domain);
                    }
                }
            }
        }
    }
}

/// Categorize links by type
pub fn categorize_links(page_links: &PageLinks) -> std::collections::HashMap<String, Vec<&Link>> {
    let mut categories = std::collections::HashMap::new();
    
    for link in &page_links.links {
        categories
            .entry(link.element_type.clone())
            .or_insert_with(Vec::new)
            .push(link);
    }
    
    categories
}
