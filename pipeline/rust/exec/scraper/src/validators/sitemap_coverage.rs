use std::collections::HashSet;
use crate::parsers::html::HtmlDocument;
use crate::validators::validation::{Validation, ValidationRule};
use url::Url;

pub struct SitemapCoverageValidator {
    sitemap_urls: HashSet<String>,
    base_url: String,
}

impl SitemapCoverageValidator {
    pub fn new(sitemap_urls: Vec<String>, base_url: &str) -> Self {
        let sitemap_urls: HashSet<_> = sitemap_urls.into_iter()
            .map(|url| Self::normalize_url(&url))
            .collect();
        
        Self {
            sitemap_urls,
            base_url: base_url.to_string(),
        }
    }

    fn normalize_url(url: &str) -> String {
        // Remove trailing slashes and convert to lowercase for comparison
        url.trim_end_matches('/')
            .to_lowercase()
    }

    fn is_internal_url(&self, url: &str) -> bool {
        url.starts_with(&self.base_url)
    }

    pub fn validate(&self, doc: &HtmlDocument, url: &str) -> Vec<Validation> {
        let mut validations = Vec::new();
        let selector = "a[href]";

        match doc.select(selector) {
            Ok(links) => {
                let current_url = Url::parse(url).ok();
                
                for link_html in links {
                    if let Some(href) = self.extract_href(&link_html) {
                        // Try to resolve relative URLs
                        let full_url = if let Some(base) = &current_url {
                            if let Ok(abs_url) = base.join(&href) {
                                abs_url.to_string()
                            } else {
                                continue;
                            }
                        } else {
                            continue;
                        };

                        // Only check internal URLs
                        if self.is_internal_url(&full_url) {
                            let normalized = Self::normalize_url(&full_url);
                            if !self.sitemap_urls.contains(&normalized) {
                                validations.push(Validation::new(
                                    ValidationRule::TextContains("in sitemap".to_string()),
                                    format!("Link to {} not found in sitemap", full_url),
                                    url.to_string(),
                                    format!("a[href=\"{}\"]", href),
                                ));
                            }
                        }
                    }
                }
            },
            Err(_) => {
                validations.push(Validation::new(
                    ValidationRule::ElementExists(selector.to_string(), "HTML tag".to_string()),
                    "Failed to query links".to_string(),
                    url.to_string(),
                    selector.to_string(),
                ));
            }
        }

        validations
    }

    fn extract_href(&self, link_html: &str) -> Option<String> {
        let start = link_html.find("href=\"")? + 6;
        let end = start + link_html[start..].find('\"')?;
        Some(link_html[start..end].to_string())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sitemap_coverage() {
        let sitemap_urls = vec![
            "https://example.com/page1".to_string(),
            "https://example.com/page2/".to_string(),
        ];
        let validator = SitemapCoverageValidator::new(sitemap_urls, "https://example.com");

        let html = r#"<html><body>
            <a href="/page1">Good link</a>
            <a href="/page3">Missing from sitemap</a>
            <a href="https://other.com">External link</a>
        </body></html>"#;
        
        let doc = HtmlDocument::parse(html).unwrap();
        let validations = validator.validate(&doc, "https://example.com");
        
        assert_eq!(validations.len(), 1);
        assert!(validations[0].message.contains("/page3"));
    }
}
