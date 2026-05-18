use crate::parsers::html::HtmlDocument;
use crate::validators::validation::{Validation, ValidationRule, ValidationSeverity};
use serde_json::{Value, from_str};

pub fn validate_json_ld(doc: &HtmlDocument, url: &str) -> Vec<Validation> {
    let mut validations = Vec::new();
    let selector = "script[type='application/ld+json']";

    match doc.select(selector) {
        Ok(scripts) => {
            let scripts: Vec<_> = scripts.iter().collect();

            // Check if any JSON-LD exists
            if scripts.is_empty() {
                validations.push(Validation::new_with_severity(
                    ValidationRule::JsonLdMissing,
                    ValidationSeverity::Warning,
                    "No JSON-LD script found".to_string(),
                    url.to_string(),
                    "head".to_string(),
                ));
                return validations;
            }

            // Validate each JSON-LD script
            for (i, script) in scripts.iter().enumerate() {
                let content = extract_script_content(script);
                
                // Parse JSON
                match from_str::<Value>(&content) {
                    Ok(json) => {
                        // Validate required fields
                        if !json.is_object() {
                            validations.push(Validation::new_with_severity(
                                ValidationRule::JsonLdInvalid,
                                ValidationSeverity::Error,
                                format!("JSON-LD script {} is not a valid object", i + 1),
                                url.to_string(),
                                selector.to_string(),
                            ));
                            continue;
                        }

                        let obj = json.as_object().unwrap();

                        // Check @context
                        if !obj.contains_key("@context") {
                            validations.push(Validation::new_with_severity(
                                ValidationRule::JsonLdContextMissing,
                                ValidationSeverity::Error,
                                format!("JSON-LD script {} missing @context", i + 1),
                                url.to_string(),
                                selector.to_string(),
                            ));
                        } else {
                            // Validate @context is schema.org
                            let context = obj.get("@context").unwrap().as_str().unwrap_or("");
                            if !context.contains("schema.org") {
                                validations.push(Validation::new_with_severity(
                                    ValidationRule::JsonLdSchemaInvalid,
                                    ValidationSeverity::Warning,
                                    format!("JSON-LD script {} @context should be schema.org", i + 1),
                                    url.to_string(),
                                    selector.to_string(),
                                ));
                            }
                        }

                        // Check @type
                        if !obj.contains_key("@type") {
                            validations.push(Validation::new_with_severity(
                                ValidationRule::JsonLdTypeMissing,
                                ValidationSeverity::Error,
                                format!("JSON-LD script {} missing @type", i + 1),
                                url.to_string(),
                                selector.to_string(),
                            ));
                        } else {
                            // Validate @type is a known schema.org type
                            let type_value = obj.get("@type").unwrap().as_str().unwrap_or("");
                            if !is_valid_schema_type(type_value) {
                                validations.push(Validation::new_with_severity(
                                    ValidationRule::JsonLdSchemaInvalid,
                                    ValidationSeverity::Warning,
                                    format!("JSON-LD script {} has unknown @type: {}", i + 1, type_value),
                                    url.to_string(),
                                    selector.to_string(),
                                ));
                            }
                        }
                    },
                    Err(e) => {
                        validations.push(Validation::new_with_severity(
                            ValidationRule::JsonLdInvalid,
                            ValidationSeverity::Error,
                            format!("JSON-LD script {} is not valid JSON: {}", i + 1, e),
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
                "Failed to query JSON-LD scripts".to_string(),
                url.to_string(),
                selector.to_string(),
            ));
        }
    }

    validations
}

fn extract_script_content(script: &str) -> String {
    // Remove <script> tags and get inner content
    let content = script
        .trim()
        .trim_start_matches("<script type=\"application/ld+json\">")
        .trim_start_matches("<script type='application/ld+json'>")
        .trim_end_matches("</script>")
        .trim();
    content.to_string()
}

fn is_valid_schema_type(type_value: &str) -> bool {
    // List of common schema.org types
    // This could be expanded or loaded from a more comprehensive list
    const COMMON_TYPES: &[&str] = &[
        "Article", "BlogPosting", "NewsArticle", "WebPage", "WebSite",
        "Organization", "Person", "Product", "Review", "BreadcrumbList",
        "Event", "Recipe", "Restaurant", "Hotel", "LocalBusiness",
        "FAQPage", "Question", "Answer", "ImageObject", "VideoObject"
    ];

    COMMON_TYPES.iter().any(|&t| type_value.eq_ignore_ascii_case(t))
}
