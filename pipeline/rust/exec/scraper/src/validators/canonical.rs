use crate::parsers::html::HtmlDocument;
use crate::validators::validation::{Validation, ValidationRule, ValidationSeverity};
use std::collections::HashSet;

pub fn validate_canonical(doc: &HtmlDocument, url: &str, sitemap_urls: &HashSet<String>) -> Vec<Validation> {
    let mut validations = Vec::new();
    let selector = "link[rel='canonical']";

    match doc.select(selector) {
        Ok(canonical_links) => {
            let canonical_links: Vec<_> = canonical_links.iter().collect();

            // Check if canonical exists
            if canonical_links.is_empty() {
                validations.push(Validation::new_with_severity(
                    ValidationRule::CanonicalMissing,
                    ValidationSeverity::Error,
                    "No canonical URL found".to_string(),
                    url.to_string(),
                    "head".to_string(),
                ));
                return validations;
            }

            // Get the canonical URL
            if let Some(canonical_tag) = canonical_links.first() {
                if let Some(canonical_url) = extract_href(canonical_tag) {
                    // Check if canonical URL is in sitemap
                    if !sitemap_urls.contains(&canonical_url) {
                        validations.push(Validation::new_with_severity(
                            ValidationRule::CanonicalNotInSitemap,
                            ValidationSeverity::Error,
                            format!("Canonical URL '{}' not found in sitemap", canonical_url),
                            url.to_string(),
                            selector.to_string(),
                        ));
                    }

                    // Check if this URL is different from its canonical
                    if url != canonical_url {
                        validations.push(Validation::new_with_severity(
                            ValidationRule::CanonicalMismatch,
                            ValidationSeverity::Error,
                            format!("URL '{}' has a different canonical URL '{}'", url, canonical_url),
                            url.to_string(),
                            selector.to_string(),
                        ));
                    }
                }
            }
        },
        Err(_) => {
            validations.push(Validation::new_with_severity(
                ValidationRule::ElementExists(selector.to_string(), "HTML tag".to_string()),
                ValidationSeverity::Error,
                "Failed to query canonical link".to_string(),
                url.to_string(),
                selector.to_string(),
            ));
        }
    }

    validations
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
