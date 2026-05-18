use crate::parsers::html::HtmlDocument;
use crate::validators::validation::{Validation, ValidationRule, ValidationSeverity};

pub fn validate_image_alt_text(doc: &HtmlDocument, url: &str) -> Vec<Validation> {
    let selector = "img";
    let mut validations = Vec::new();

    match doc.select(selector) {
        Ok(images) => {
            for (i, img_html) in images.iter().enumerate() {
                if !img_html.contains("alt=\"") && !img_html.contains("alt='") {
                    validations.push(Validation::new_with_severity(
                        ValidationRule::AttributeExists("alt".to_string()),
                        ValidationSeverity::Error,
                        format!("Image {} is missing alt text. Image html: {}", i + 1, img_html),
                        url.to_string(),
                        format!("{}:nth-of-type({})", selector, i + 1),
                    ));
                } else if img_html.contains("alt=\"\"") || img_html.contains("alt=''") {
                    validations.push(Validation::new_with_severity(
                        ValidationRule::AttributeEmpty("alt".to_string()),
                        ValidationSeverity::Warning,
                        format!("Image {} has empty alt text. Image html: {}", i + 1, img_html),
                        url.to_string(),
                        format!("{}:nth-of-type({})", selector, i + 1),
                    ));
                }
            }
        },
        Err(_) => {
            validations.push(Validation::new(
                ValidationRule::ElementExists(selector.to_string(), "HTML tag".to_string()),
                "Failed to query HTML tag".to_string(),
                url.to_string(),
                selector.to_string(),
            ));
        }
    }

    validations
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_valid_alt_text() {
        let html = r#"<html><body><img src="test.jpg" alt="A test image"></body></html>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        let validations = validate_image_alt_text(&doc, "https://example.com");
        assert!(validations.is_empty());
    }

    #[test]
    fn test_missing_alt_text() {
        let html = r#"<html><body><img src="test.jpg"></body></html>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        let validations = validate_image_alt_text(&doc, "https://example.com");
        assert_eq!(validations.len(), 1);
        assert!(matches!(validations[0].rule, ValidationRule::AttributeExists(_)));
    }

    #[test]
    fn test_empty_alt_text() {
        let html = r#"<html><body><img src="test.jpg" alt=""></body></html>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        let validations = validate_image_alt_text(&doc, "https://example.com");
        assert_eq!(validations.len(), 1);
        assert!(matches!(validations[0].rule, ValidationRule::AttributeValue(_, _)));
    }

    #[test]
    fn test_multiple_images() {
        let html = r#"<html><body>
            <img src="1.jpg" alt="Good">
            <img src="2.jpg">
            <img src="3.jpg" alt="">
        </body></html>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        let validations = validate_image_alt_text(&doc, "https://example.com");
        assert_eq!(validations.len(), 2);
    }
}
