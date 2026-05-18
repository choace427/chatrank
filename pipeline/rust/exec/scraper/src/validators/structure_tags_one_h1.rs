use crate::parsers::html::HtmlDocument;
use crate::validators::validation::{Validation, ValidationRule};

pub fn validate_one_h1(doc: &HtmlDocument, url: &str) -> Vec<Validation> {
    let selector = "h1";
    let mut validations = Vec::new();

    match doc.select(selector) {
        Ok(h1_elements) => {
            let count = h1_elements.len();
            if count == 0 {
                validations.push(Validation::new(
                    ValidationRule::MinElements(1),
                    "Page must have at least one H1 tag".to_string(),
                    url.to_string(),
                    selector.to_string(),
                ));
            } else if count > 1 {
                validations.push(Validation::new(
                    ValidationRule::MaxElements(1),
                    format!("Page has {} H1 tags, should only have one", count),
                    url.to_string(),
                    selector.to_string(),
                ));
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
    fn test_one_h1_valid() {
        let html = r#"<html><body><h1>Title</h1><h2>Subtitle</h2></body></html>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        let validations = validate_one_h1(&doc, "https://example.com");
        assert!(validations.is_empty());
    }

    #[test]
    fn test_no_h1() {
        let html = r#"<html><body><h2>Not a title</h2></body></html>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        let validations = validate_one_h1(&doc, "https://example.com");
        assert_eq!(validations.len(), 1);
        assert!(matches!(validations[0].rule, ValidationRule::MinElements(1)));
    }

    #[test]
    fn test_multiple_h1() {
        let html = r#"<html><body><h1>Title 1</h1><h1>Title 2</h1></body></html>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        let validations = validate_one_h1(&doc, "https://example.com");
        assert_eq!(validations.len(), 1);
        assert!(matches!(validations[0].rule, ValidationRule::MaxElements(1)));
    }
}
