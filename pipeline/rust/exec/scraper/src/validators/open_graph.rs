use crate::parsers::html::HtmlDocument;
use crate::validators::validation::{Validation, ValidationRule, ValidationSeverity};

const REQUIRED_OG_TAGS: [&str; 4] = [
    "og:title",
    "og:description", 
    "og:image",
    "og:url"
];

const RECOMMENDED_OG_TAGS: [&str; 3] = [
    "og:type",
    "og:site_name",
    "og:locale"
];

const MIN_DESCRIPTION_LENGTH: usize = 120;
const MAX_DESCRIPTION_LENGTH: usize = 250;
const URL_PATTERN: &str = "http";

pub fn validate_open_graph(doc: &HtmlDocument, url: &str) -> Vec<Validation> {
    let mut validations = Vec::new();
    let selector = "meta[property^='og:']";

    match doc.select(selector) {
        Ok(meta_tags) => {
            let mut found_tags = Vec::new();
            let mut title_content = String::new();
            let mut desc_content = String::new();
            
            // Collect all OG tags and their content
            for tag in meta_tags.iter() {
                if let Some(property) = extract_property(tag) {
                    found_tags.push(property.clone());
                    
                    if let Some(content) = extract_content(tag) {
                        match property.as_str() {
                            "og:title" => title_content = content,
                            "og:description" => desc_content = content,
                            _ => {}
                        }
                    }
                }
            }

            // Check required tags
            for &tag in REQUIRED_OG_TAGS.iter() {
                if !found_tags.contains(&tag.to_string()) {
                    validations.push(Validation::new_with_severity(
                        ValidationRule::ElementExists(tag.to_string(), "HTML tag".to_string()),
                        ValidationSeverity::Error,
                        format!("Missing required Open Graph tag: {}", tag),
                        url.to_string(),
                        format!("meta[property='{}']", tag),
                    ));
                }
            }

            // Check recommended tags
            for &tag in RECOMMENDED_OG_TAGS.iter() {
                if !found_tags.contains(&tag.to_string()) {
                    validations.push(Validation::new_with_severity(
                        ValidationRule::ElementExists(tag.to_string(), "header meta tag".to_string()),
                        ValidationSeverity::Warning,
                        format!("Missing recommended Open Graph tag: {}", tag),
                        url.to_string(),
                        format!("meta[property='{}']", tag),
                    ));
                }
            }

            // Validate description length
            if !desc_content.is_empty() {
                let desc_len = desc_content.len();
                if desc_len < MIN_DESCRIPTION_LENGTH || desc_len > MAX_DESCRIPTION_LENGTH {
                    validations.push(Validation::new_with_severity(
                        ValidationRule::OGDescriptionLength(MIN_DESCRIPTION_LENGTH, MAX_DESCRIPTION_LENGTH),
                        ValidationSeverity::Warning,
                        format!("Open Graph description length ({}) is outside recommended range ({}-{})", 
                            desc_len, MIN_DESCRIPTION_LENGTH, MAX_DESCRIPTION_LENGTH),
                        url.to_string(),
                        "meta[property='og:description']".to_string(),
                    ));
                }
            }

            // Check for duplicate content
            if !title_content.is_empty() && !desc_content.is_empty() {
                if title_content.trim().eq_ignore_ascii_case(desc_content.trim()) {
                    validations.push(Validation::new_with_severity(
                        ValidationRule::OGDuplicateContent,
                        ValidationSeverity::Warning,
                        "Open Graph title and description are identical".to_string(),
                        url.to_string(),
                        "meta[property^='og:']".to_string(),
                    ));
                }
            }

            // Check for URLs in content
            if title_content.contains(URL_PATTERN) || desc_content.contains(URL_PATTERN) {
                validations.push(Validation::new_with_severity(
                    ValidationRule::OGContainsUrl,
                    ValidationSeverity::Warning,
                    "Open Graph title or description contains a URL".to_string(),
                    url.to_string(),
                    "meta[property^='og:']".to_string(),
                ));
            }
        },
        Err(_) => {
            validations.push(Validation::new_with_severity(
                ValidationRule::ElementExists(selector.to_string(), "HTML tag".to_string()),
                ValidationSeverity::Error,
                "Failed to query Open Graph meta tags".to_string(),
                url.to_string(),
                selector.to_string(),
            ));
        }
    }

    validations
}

fn extract_content(tag: &str) -> Option<String> {
    let content_attr = if tag.contains("content=\"") {
        "content=\""
    } else if tag.contains("content='") {
        "content='"
    } else {
        return None;
    };

    let content_start = tag.find(content_attr)? + content_attr.len();
    let quote = content_attr.chars().last().unwrap();
    let content_end = tag[content_start..].find(quote)?;
    Some(tag[content_start..content_start + content_end].to_string())
}

fn extract_property(tag: &str) -> Option<String> {
    let property_start = tag.find("property=\"og:")?;
    let content_start = property_start + "property=\"og:".len();
    let content_end = tag[content_start..].find("\"")?;
    Some(format!("og:{}", &tag[content_start..content_start + content_end]))
}
