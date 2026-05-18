use std::sync::Arc;
use crate::parsers::html::HtmlDocument;
use crate::validators::{
    validate_performance,
    validate_one_h1,
    validate_image_alt_text,
    validate_link_accessibility,
    validate_open_graph,
    canonical::validate_canonical,
    json_ld::validate_json_ld,
    url_structure::validate_url_structure,
    link::validate_links,
    http_status::validate_http_status,
    robots::validate_robots,
    Validation,
    SitemapCoverageValidator,
    ResponseMetrics,
};
use std::collections::HashSet;

/// Configuration for running validators
pub struct ValidatorConfig {
    pub sitemap_urls: Vec<String>,
    pub base_url: String,
}

impl ValidatorConfig {
    pub fn for_test() -> Self {
        Self {
            sitemap_urls: Vec::new(),
            base_url: String::new(),
        }
    }
}

/// Response data for validation
pub struct ValidationResponse {
    pub doc: HtmlDocument,
    pub metrics: ResponseMetrics,
}

pub struct ValidationResults {
    pub validations: Vec<Validation>,
    pub linked_urls: Vec<String>,
}

/// Runs all available validators on the given HTML document
pub fn run_all_validators(
    response: &ValidationResponse,
    url: &str,
    config: Arc<ValidatorConfig>
) -> ValidationResults {
    let mut validations = Vec::new();
    let mut linked_urls = Vec::new();

    // Run HTTP status validator first
    validations.extend(validate_http_status(&response.doc, url, &response.metrics));

    // Run robots validator
    validations.extend(validate_robots(&response.doc, url, &response.metrics, true)); // TODO: Pass actual robots.txt allow/disallow status

    // Run URL structure validator
    validations.extend(validate_url_structure(url));

    // Run performance validators
    validations.extend(validate_performance(&response.metrics, url));

    // Run structure validators
    validations.extend(validate_one_h1(&response.doc, url));

    // Run accessibility validators
    validations.extend(validate_image_alt_text(&response.doc, url));
    validations.extend(validate_link_accessibility(&response.doc, url));
    let links_result = validate_links(&response.doc, url);
    validations.extend(links_result.validations);
    linked_urls.extend(links_result.linked_urls);
    validations.extend(validate_open_graph(&response.doc, url));

    // Run canonical validator
    let sitemap_urls: HashSet<String> = config.sitemap_urls.iter().cloned().collect();
    validations.extend(validate_canonical(&response.doc, url, &sitemap_urls));

    // Run JSON-LD validator
    validations.extend(validate_json_ld(&response.doc, url));

    // Run sitemap coverage validator
    let sitemap_validator = SitemapCoverageValidator::new(config.sitemap_urls.clone(), &config.base_url);
    validations.extend(sitemap_validator.validate(&response.doc, url));

    ValidationResults {
        validations,
        linked_urls,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_all_valid() {
        let html = r#"<html><body>
            <h1>Title</h1>
            <img src="test.jpg" alt="Test image">
            <a href="test">Click here</a>
        </body></html>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        let metrics = ResponseMetrics::for_test();
        let response = ValidationResponse { doc, metrics };
        let validations = run_all_validators(&response, "https://example.com", Arc::new(ValidatorConfig::for_test()));
        assert!(validations.validations.is_empty(), "Expected no validations for valid HTML");
    }

    #[test]
    fn test_multiple_issues() {
        let html = r#"<html><body>
            <h1>Title 1</h1>
            <h1>Title 2</h1>
            <img src="test.jpg">
            <a href="test"></a>
        </body></html>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        let metrics = ResponseMetrics::for_test();
        let response = ValidationResponse { doc, metrics };
        let result = run_all_validators(&response, "https://example.com", Arc::new(ValidatorConfig::for_test()));
        assert_eq!(result.validations.len(), 3, "Expected 3 validation issues");
    }

    #[test]
    fn test_empty_document() {
        let html = "<html><body></body></html>";
        let doc = HtmlDocument::parse(html).unwrap();
        let metrics = ResponseMetrics::for_test();
        let response = ValidationResponse { doc, metrics };
        let result = run_all_validators(&response, "https://example.com", Arc::new(ValidatorConfig::for_test()));
        assert_eq!(result.validations.len(), 1, "Expected 1 validation issue (missing h1)");
    }
}
