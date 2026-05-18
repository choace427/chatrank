use crate::validators::validation::{Validation, ValidationRule, ValidationSeverity};
use url::Url;
use std::collections::HashSet;

pub fn validate_url_structure(url: &str) -> Vec<Validation> {
    let mut validations = Vec::new();
    
    // Parse URL
    let parsed_url = match Url::parse(url) {
        Ok(u) => u,
        Err(_) => {
            validations.push(Validation::new_with_severity(
                ValidationRule::UrlInvalid,
                ValidationSeverity::Error,
                "Invalid URL format".to_string(),
                url.to_string(),
                url.to_string(),
            ));
            return validations;
        }
    };

    // Check for non-ASCII characters that should be UTF-8 encoded
    if url.chars().any(|c| !c.is_ascii() && !url.contains(&utf8_percent_encode(&c.to_string()))) {
        validations.push(Validation::new_with_severity(
            ValidationRule::UrlNonAsciiChars,
            ValidationSeverity::Error,
            "URL contains non-ASCII characters that should be UTF-8 encoded".to_string(),
            url.to_string(),
            url.to_string(),
        ));
    }

    // Check for long ID numbers in path
    if let Some(path) = parsed_url.path_segments() {
        for segment in path {
            if segment.len() > 20 && segment.chars().all(|c| c.is_ascii_digit()) {
                validations.push(Validation::new_with_severity(
                    ValidationRule::UrlLongId,
                    ValidationSeverity::Warning,
                    "URL contains long ID numbers instead of readable words".to_string(),
                    url.to_string(),
                    segment.to_string(),
                ));
            }
        }
    }

    // Check for URL fragments
    if parsed_url.fragment().is_some() {
        validations.push(Validation::new_with_severity(
            ValidationRule::UrlFragment,
            ValidationSeverity::Warning,
            "URL contains fragment which may be used to change content".to_string(),
            url.to_string(),
            url.to_string(),
        ));
    }

    // Check for underscores in path
    if url.contains('_') {
        validations.push(Validation::new_with_severity(
            ValidationRule::UrlUnderscore,
            ValidationSeverity::Warning,
            "URL uses underscores instead of recommended hyphens".to_string(),
            url.to_string(),
            url.to_string(),
        ));
    }

    // Check for joined words without separators
    if let Some(path) = parsed_url.path_segments() {
        for segment in path {
            if segment.len() > 20 && !segment.contains('-') && !segment.contains('_') {
                validations.push(Validation::new_with_severity(
                    ValidationRule::UrlJoinedWords,
                    ValidationSeverity::Warning,
                    "URL contains words joined together without separator".to_string(),
                    url.to_string(),
                    segment.to_string(),
                ));
            }
        }
    }

    // Check query parameters
    if let Some(query) = parsed_url.query() {
        // Check for non-standard parameter separators
        if query.contains(':') || query.contains(",,") || query.contains("[") || query.contains("]") {
            validations.push(Validation::new_with_severity(
                ValidationRule::UrlInvalidParams,
                ValidationSeverity::Warning,
                "URL uses non-standard parameter separators".to_string(),
                url.to_string(),
                query.to_string(),
            ));
        }

        // Check for session IDs
        let session_patterns = ["sid=", "sessionid=", "sessid=", "session="];
        if session_patterns.iter().any(|&pattern| query.contains(pattern)) {
            validations.push(Validation::new_with_severity(
                ValidationRule::UrlSessionId,
                ValidationSeverity::Warning,
                "URL contains session IDs which can create duplicate content".to_string(),
                url.to_string(),
                query.to_string(),
            ));
        }

        // Check for tracking IDs
        let tracking_patterns = ["trackingid=", "utm_"];
        if tracking_patterns.iter().any(|&pattern| query.contains(pattern)) {
            validations.push(Validation::new_with_severity(
                ValidationRule::UrlTrackingId,
                ValidationSeverity::Warning,
                "URL contains tracking IDs which can create duplicate content".to_string(),
                url.to_string(),
                query.to_string(),
            ));
        }

        // Check for complex or redundant parameters
        let params: HashSet<_> = query.split('&').collect();
        if params.len() > 5 {
            validations.push(Validation::new_with_severity(
                ValidationRule::UrlComplexParams,
                ValidationSeverity::Warning,
                "URL has a high number of query parameters".to_string(),
                url.to_string(),
                query.to_string(),
            ));
        }

        // Check for calendar-related infinite spaces
        let calendar_patterns = ["year=", "month=", "day=", "date="];
        if calendar_patterns.iter().filter(|&&pattern| query.contains(pattern)).count() >= 2 {
            validations.push(Validation::new_with_severity(
                ValidationRule::UrlInfiniteSpace,
                ValidationSeverity::Warning,
                "URL contains calendar parameters that could generate infinite spaces".to_string(),
                url.to_string(),
                query.to_string(),
            ));
        }
    }

    // Check for broken relative links (repeated path elements)
    if let Some(path) = parsed_url.path_segments() {
        let path_segments: Vec<_> = path.collect();
        let unique_segments: HashSet<_> = path_segments.iter().collect();
        if path_segments.len() > unique_segments.len() + 2 {
            validations.push(Validation::new_with_severity(
                ValidationRule::UrlBrokenRelative,
                ValidationSeverity::Warning,
                "URL contains repeated path elements that may indicate broken relative links".to_string(),
                url.to_string(),
                parsed_url.path().to_string(),
            ));
        }
    }

    // Check for mixed case in hostname (where server might treat them the same)
    let hostname = parsed_url.host_str().unwrap_or("");
    if hostname.chars().any(|c| c.is_ascii_uppercase()) {
        validations.push(Validation::new_with_severity(
            ValidationRule::UrlCaseMismatch,
            ValidationSeverity::Warning,
            "URL contains mixed case in hostname which may cause issues".to_string(),
            url.to_string(),
            hostname.to_string(),
        ));
    }

    validations
}

fn utf8_percent_encode(s: &str) -> String {
    s.bytes()
        .map(|b| format!("%{:02X}", b))
        .collect()
}
