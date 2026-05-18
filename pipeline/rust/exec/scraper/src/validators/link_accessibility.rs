use crate::parsers::html::HtmlDocument;
use crate::validators::validation::{Validation, ValidationRule, ValidationSeverity};

pub fn validate_link_accessibility(doc: &HtmlDocument, url: &str) -> Vec<Validation> {
    let selector = "a";
    let mut validations = Vec::new();
    const MIN_TEXT_LENGTH: usize = 3;

    match doc.select(selector) {
        Ok(links) => {
            for (i, link_html) in links.iter().enumerate() {
                let mut is_accessible = false;

                // Check for non-empty text content
                if link_html.contains(">") {
                    let inner_text = extract_inner_text(link_html);
                    if inner_text.len() >= MIN_TEXT_LENGTH {
                        is_accessible = true;
                    }
                }

                // Check for valid aria-label
                if !is_accessible && (link_html.contains("aria-label=\"") || link_html.contains("aria-label='")) {
                    let aria_label = extract_aria_label(link_html);
                    if aria_label.len() >= MIN_TEXT_LENGTH {
                        is_accessible = true;
                    }
                }

                // If link is not accessible, create validation
                if !is_accessible {
                    validations.push(Validation::new_with_severity(
                        ValidationRule::TextContains("accessible text".to_string()),
                        ValidationSeverity::Error,
                        format!("Link {} has insufficient text content (min {} chars) or aria-label", i + 1, MIN_TEXT_LENGTH),
                        url.to_string(),
                        format!("{}{}", selector, format!(":nth-of-type({})", i + 1)),
                    ));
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

    validations
}

// Extract actual text content, ignoring HTML tags
fn extract_inner_text(html: &str) -> String {
    let mut result = String::new();
    let mut in_tag = false;
    
    for c in html.chars() {
        match c {
            '<' => in_tag = true,
            '>' => in_tag = false,
            _ if !in_tag => result.push(c),
            _ => {}
        }
    }
    
    result.trim().to_string()
}

// Extract aria-label content
fn extract_aria_label(html: &str) -> String {
    let start_double = html.find("aria-label=\"");
    let start_single = html.find("aria-label='");
    
    if let Some(start) = start_double {
        let content_start = start + "aria-label=\"".len();
        if let Some(end) = html[content_start..].find('"') {
            return html[content_start..content_start + end].trim().to_string();
        }
    } else if let Some(start) = start_single {
        let content_start = start + "aria-label='".len();
        if let Some(end) = html[content_start..].find('\'') {
            return html[content_start..content_start + end].trim().to_string();
        }
    }
    
    String::new()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_valid_link_text() {
        let html = r#"<html><body><a href="test">Click here</a></body></html>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        let validations = validate_link_accessibility(&doc, "https://example.com");
        assert!(validations.is_empty());
    }

    #[test]
    fn test_valid_link_aria() {
        let html = r#"<html><body><a href="test" aria-label="Click here"></a></body></html>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        let validations = validate_link_accessibility(&doc, "https://example.com");
        assert!(validations.is_empty());
    }

    #[test]
    fn test_empty_link() {
        let html = r#"<html><body><a href="test"></a></body></html>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        let validations = validate_link_accessibility(&doc, "https://example.com");
        assert_eq!(validations.len(), 1);
        assert!(matches!(validations[0].rule, ValidationRule::TextContains(_)));
    }

    #[test]
    fn test_empty_aria_label() {
        let html = r#"<html><body><a href="test" aria-label=""></a></body></html>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        let validations = validate_link_accessibility(&doc, "https://example.com");
        assert_eq!(validations.len(), 1);
    }

    #[test]
    fn test_multiple_links() {
        let html = r#"<html><body>
            <a href="1">Good link</a>
            <a href="2" aria-label="Also good"></a>
            <a href="3"></a>
            <a href="4" aria-label=""></a>
        </body></html>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        let validations = validate_link_accessibility(&doc, "https://example.com");
        assert_eq!(validations.len(), 2);
    }
}
