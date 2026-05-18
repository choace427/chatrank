use crate::parsers::html::HtmlDocument;
use crate::validators::validation::{Validation, ValidationRule, ValidationSeverity};
use crate::validators::ResponseMetrics;

pub fn validate_http_status(doc: &HtmlDocument, url: &str, metrics: &ResponseMetrics) -> Vec<Validation> {
    let mut validations = Vec::new();
    let status = metrics.status;

    // Check content type
    if let Some(content_type) = &metrics.content_type {
        if !content_type.starts_with("text/html") && !content_type.starts_with("application/xhtml+xml") {
            validations.push(Validation::new_with_severity(
                ValidationRule::HttpContentTypeMismatch,
                ValidationSeverity::Warning,
                format!("Unexpected content type: {}", content_type),
                url.to_string(),
                url.to_string(),
            ));
        }
    }

    // Check for rate limiting headers
    let rate_limit_headers = ["x-ratelimit-remaining", "x-rate-limit-remaining", "retry-after"];
    if metrics.headers.iter().any(|(k, _)| rate_limit_headers.iter().any(|&h| k.eq_ignore_ascii_case(h))) {
        validations.push(Validation::new_with_severity(
            ValidationRule::HttpRateLimited,
            ValidationSeverity::Warning,
            "Rate limiting headers detected".to_string(),
            url.to_string(),
            url.to_string(),
        ));
    }

    // Check redirect chain length with different severity levels
    match metrics.redirect_count {
        1..=4 => {
            validations.push(Validation::new_with_severity(
                ValidationRule::HttpRedirectChainInfo,
                ValidationSeverity::Info,
                format!("URL has {} redirects", metrics.redirect_count),
                url.to_string(),
                url.to_string(),
            ));
        },
        5..=9 => {
            validations.push(Validation::new_with_severity(
                ValidationRule::HttpRedirectChainLong,
                ValidationSeverity::Warning,
                format!("URL has {} redirects, consider reducing the chain", metrics.redirect_count),
                url.to_string(),
                url.to_string(),
            ));
        },
        10.. => {
            validations.push(Validation::new_with_severity(
                ValidationRule::HttpRedirectChainTooLong,
                ValidationSeverity::Error,
                format!("URL has {} redirects, exceeding the recommended limit of 10", metrics.redirect_count),
                url.to_string(),
                url.to_string(),
            ));
        },
        _ => ()
    }

    // Check for soft 404s (200 status but error-like content)
    if status == 200 {
        if is_soft_404(&doc) {
            validations.push(Validation::new_with_severity(
                ValidationRule::HttpSoft404,
                ValidationSeverity::Error,
                "Page returns 200 but appears to be an error page".to_string(),
                url.to_string(),
                url.to_string(),
            ));
        }

        // Check for empty content
        if is_empty_content(&doc) {
            validations.push(Validation::new_with_severity(
                ValidationRule::HttpEmptyContent,
                ValidationSeverity::Error,
                "Page returns 200 but has no meaningful content".to_string(),
                url.to_string(),
                url.to_string(),
            ));
        }
    }

    // Handle specific redirect types
    match status {
        301 => {
            validations.push(Validation::new_with_severity(
                ValidationRule::HttpPermanentRedirect,
                ValidationSeverity::Info,
                "Permanent redirect (301) - consider updating the URL".to_string(),
                url.to_string(),
                url.to_string(),
            ));
        },
        302 => {
            validations.push(Validation::new_with_severity(
                ValidationRule::HttpWeakRedirect,
                ValidationSeverity::Warning,
                "Temporary redirect (302) - should this be a permanent redirect?".to_string(),
                url.to_string(),
                url.to_string(),
            ));
        },
        304 => {
            validations.push(Validation::new_with_severity(
                ValidationRule::HttpNotModified,
                ValidationSeverity::Info,
                "Not Modified (304) response".to_string(),
                url.to_string(),
                url.to_string(),
            ));
        },
        405 => {
            validations.push(Validation::new_with_severity(
                ValidationRule::HttpMethodNotAllowed,
                ValidationSeverity::Error,
                "Method Not Allowed (405) - check allowed HTTP methods".to_string(),
                url.to_string(),
                url.to_string(),
            ));
        },
        _ => ()
    }

    // Handle 4xx client errors
    if (400..=499).contains(&status) && status != 429 && status != 405 {
        validations.push(Validation::new_with_severity(
            ValidationRule::HttpClientError,
            ValidationSeverity::Error,
            format!("Client error: HTTP {}", status),
            url.to_string(),
            url.to_string(),
        ));
    }

    // Handle 429 too many requests separately
    if status == 429 {
        validations.push(Validation::new_with_severity(
            ValidationRule::HttpTooManyRequests,
            ValidationSeverity::Warning,
            "Server indicates it's receiving too many requests".to_string(),
            url.to_string(),
            url.to_string(),
        ));
    }

    // Handle 5xx server errors
    if (500..=599).contains(&status) {
        validations.push(Validation::new_with_severity(
            ValidationRule::HttpServerError,
            ValidationSeverity::Error,
            format!("Server error: HTTP {}", status),
            url.to_string(),
            url.to_string(),
        ));
    }

    // Handle network errors
    let error_header = metrics.headers.iter()
        .find(|(k, _)| k.eq_ignore_ascii_case("x-error"))
        .map(|(_, v)| v);

    if let Some(error) = error_header {
        let error_str = error.to_lowercase();

        if error_str.contains("timeout") {
            validations.push(Validation::new_with_severity(
                ValidationRule::NetworkTimeout,
                ValidationSeverity::Error,
                "Connection timed out".to_string(),
                url.to_string(),
                url.to_string(),
            ));
        } else if error_str.contains("connection reset") {
            validations.push(Validation::new_with_severity(
                ValidationRule::NetworkConnectionReset,
                ValidationSeverity::Error,
                "Connection was reset".to_string(),
                url.to_string(),
                url.to_string(),
            ));
        } else if error_str.contains("dns") {
            validations.push(Validation::new_with_severity(
                ValidationRule::NetworkDnsError,
                ValidationSeverity::Error,
                "DNS resolution failed".to_string(),
                url.to_string(),
                url.to_string(),
            ));
        } else if error_str.contains("forbidden") || error_str.contains("blocked") {
            validations.push(Validation::new_with_severity(
                ValidationRule::NetworkFirewallBlock,
                ValidationSeverity::Error,
                "Access appears to be blocked by firewall".to_string(),
                url.to_string(),
                url.to_string(),
            ));
        }
    }

    validations
}

fn is_soft_404(doc: &HtmlDocument) -> bool {
    let error_phrases = [
        "404", "not found", "page not found", "doesn't exist",
        "error", "page error", "no results found",
        "page unavailable", "content unavailable"
    ];

    // Check title for error phrases
    if let Ok(titles) = doc.select("title") {
        for title in titles {
            let title_text = title.to_lowercase();
            if error_phrases.iter().any(|phrase| title_text.contains(phrase)) {
                return true;
            }
        }
    }

    // Check main content for error phrases
    if let Ok(bodies) = doc.select("body") {
        for body in bodies {
            let body_text = body.to_lowercase();
            if error_phrases.iter().any(|phrase| body_text.contains(phrase)) 
               && body_text.len() < 1000 { // Short error pages
                return true;
            }
        }
    }

    false
}

fn is_empty_content(doc: &HtmlDocument) -> bool {
    if let Ok(bodies) = doc.select("body") {
        for body in bodies {
            let body_text = body.trim();
            // Consider empty if less than 50 characters of actual content
            if body_text.len() >= 50 {
                return false;
            }
        }
    }
    true // No body found
}
