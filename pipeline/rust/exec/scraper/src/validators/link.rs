use crate::parsers::html::HtmlDocument;
use crate::validators::validation::{Validation, ValidationRule, ValidationSeverity};
use url::Url;

pub struct LinkValidationResponse {
    pub validations: Vec<Validation>,
    pub linked_urls: Vec<String>,
}

fn to_full_link(page: &str, href: &str) -> Result<String, Validation> {
    let page_url = match Url::parse(page) {
        Ok(url) => url,
        Err(_) => return Err(Validation::new_with_severity(
            ValidationRule::LinkAmbiguous,
            ValidationSeverity::Error,
            format!("Invalid URL: {}", page),
            page.to_string(),
            String::new(),
        )),
    };

    let page_host = match page_url.host_str() {
        Some(host) => host,
        None => return Err(Validation::new_with_severity(
            ValidationRule::LinkAmbiguous,
            ValidationSeverity::Error,
            format!("Invalid URL: {}", page),
            page.to_string(),
            String::new(),
        )),
    };
    let page_scheme = page_url.scheme();
    let page_path = page_url.path().trim_end_matches('/');
    
    if href.starts_with("http://") || href.starts_with("https://") {
        Ok(href.to_string())
    } else if href.starts_with("//") {
        Ok(format!("{}:{}", page_scheme, href))
    } else if href.starts_with("://") {
        Ok(format!("{}{}", page_scheme, href))
    } else if href.starts_with("/") {
        Ok(format!("{}://{}{}",  page_scheme, page_host, href))
    } else if href.starts_with('#') {
        Ok(format!("{}{}{}", page_scheme, page_host, href))
    } else if href.starts_with("../") {
        let new_path = resolve_relative_path(href, page_path, page)?;
        Ok(format!("{}://{}{}", page_scheme, page_host, new_path))
    } else if href.starts_with("./") {
        // For ./ paths, just remove the ./ prefix and treat as a regular relative path
        Ok(format!("{}://{}/{}{}",
            page_scheme,
            page_host,
            page_path,
            &href[2..]
        ))
    } else if href.starts_with(".") {
        Ok(format!("{}{}{}", page_scheme, page_host, href))
    } else {
        Err(Validation::new_with_severity(
            ValidationRule::LinkAmbiguous,
            ValidationSeverity::Error,
            format!("Invalid URL: {}", href),
            page.to_string(),
            String::new(),
        ))
    }
}
    
pub fn validate_links(doc: &HtmlDocument, url: &str) -> LinkValidationResponse {
    let mut validations = Vec::new();
    let mut linked_urls = Vec::new();
    let selector = "a";

    match doc.select(selector) {
        Ok(links) => {
            for (i, link) in links.iter().enumerate() {
                // Check if href exists
                if !link.contains("href=") {
                    validations.push(Validation::new_with_severity(
                        ValidationRule::LinkMissingHref,
                        ValidationSeverity::Error,
                        format!("Link {} is missing href attribute", i + 1),
                        url.to_string(),
                        format!("{}:nth-of-type({})", selector, i + 1),
                    ));
                    continue;
                }

                // Extract href value
                if let Some(href) = extract_href(link) {
                    // Check for ambiguous relative links
                    if href.starts_with("mailto:") || href.starts_with("tel:") {
                        // pass
                    } else {
                        let full_link = to_full_link(url, &href);
                        match full_link {
                            Ok(link) => linked_urls.push(link),
                            Err(e) => validations.push(e),
                        }
                    }
                }
            }
        },
        Err(_) => {
            validations.push(Validation::new_with_severity(
                ValidationRule::ElementExists(selector.to_string(), "HTML tag".to_string()),
                ValidationSeverity::Error,
                "Failed to query links".to_string(),
                url.to_string(),
                selector.to_string(),
            ));
        }
    }

    LinkValidationResponse {
        validations,
        linked_urls,
    }
}

fn extract_href(tag: &str) -> Option<String> {
    let href_attr = if tag.contains("href=\"") {
        "href=\""
    } else if tag.contains("href='") {
        "href='"
    } else {
        return None;
    };

    let href_start = tag.find(href_attr)? + href_attr.len();
    let quote = href_attr.chars().last().unwrap();
    let href_end = tag[href_start..].find(quote)?;
    Some(tag[href_start..href_start + href_end].to_string())
}

fn resolve_relative_path(href: &str, page_path: &str, page: &str) -> Result<String, Validation> {
    // Count the number of ".." sequences at the start of the href
    let mut backtrack_count = 0;
    let mut remaining_path = href;
    
    while remaining_path.starts_with("../") {
        backtrack_count += 1;
        remaining_path = &remaining_path[3..];
    }
    
    // Split the page URL path into segments
    let mut path_segments: Vec<&str> = page_path.split('/').collect();
    
    // Remove the file component if it exists
    if path_segments.last().map_or(false, |s| s.contains('.')) {
        path_segments.pop();
    }
    
    // Check if we're trying to backtrack more levels than available
    if backtrack_count > path_segments.len() {
        return Err(Validation::new_with_severity(
            ValidationRule::UrlBrokenRelative,
            ValidationSeverity::Error,
            format!("Cannot resolve relative URL - too many '../' in path: {}", href),
            page.to_string(),
            href.to_string(),
        ));
    }
    
    // Remove the appropriate number of path segments
    path_segments.truncate(path_segments.len() - backtrack_count);
    
    // Construct the new path
    Ok(if path_segments.is_empty() {
        "/".to_string()
    } else {
        format!("{}/", path_segments.join("/"))
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_resolve_relative_path() {
        let test_cases = vec![
            // Basic case with one level up
            ("../page.html", "https://example.com/a/b/c/d.html", "https://example.com/a/b/c/page.html"),
            // Two levels up
            ("../../page.html", "https://example.com/a/b/c/d.html", "https://example.com/a/b/page.html"),
            // Back to root
            ("../../../page.html", "https://example.com/a/b/c/d.html", "https://example.com/a/page.html"),
            // With subdirectory
            ("../../dir/page.html", "https://example.com/a/b/c/d.html", "https://example.com/a/b/dir/page.html"),
            // From directory (no file)
            ("../page.html", "https://example.com/a/b/c/", "https://example.com/a/b/page.html"),
        ];

        for (href, page, expected) in test_cases {
            let page_url = Url::parse(page).unwrap();
            let page_path = page_url.path();
            let result = resolve_relative_path(href, page_path, page).unwrap();
            assert_eq!(result, expected.to_string());
        }
    }

    #[test]
    fn test_resolve_relative_path_errors() {
        let test_cases = vec![
            // Too many levels up
            ("../../../../page.html", "https://example.com/a/b/c/d.html"),
            // Way too many levels up
            ("../../../../../../../page.html", "https://example.com/a/b/c/d.html"),
            // Too many from root
            ("../page.html", "https://example.com/index.html"),
        ];

        for (href, page) in test_cases {
            let page_url = Url::parse(page).unwrap();
            let page_path = page_url.path();
            let result = resolve_relative_path(href, page_path, page);
            assert!(result.is_err());
            if let Err(validation) = result {
                assert!(matches!(validation.rule, ValidationRule::UrlBrokenRelative));
            }
        }
    }
}
