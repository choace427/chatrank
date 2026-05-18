use crate::validators::validation::{Validation, ValidationRule, ValidationSeverity};
use reqwest::Response;
use std::time::Duration;

#[derive(Debug, Clone)]
pub struct ResponseMetrics {
    pub status: u16,
    pub duration: Duration,
    pub redirect_count: usize,
    pub content_type: Option<String>,
    pub content_length: Option<usize>,
    pub headers: Vec<(String, String)>,
}

impl ResponseMetrics {
    pub fn for_test() -> Self {
        Self {
            status: 200,
            duration: Duration::from_millis(100),
            redirect_count: 0,
            content_type: None,
            content_length: None,
            headers: Vec::new(),
        }
    }
}

impl ResponseMetrics {
    pub fn from_response(response: &Response, duration: Duration) -> Self {
        let status = response.status().as_u16();
        let redirect_count = response.url().path().matches('/').count() - 1;
        let content_type = response.headers()
            .get("content-type")
            .and_then(|v| v.to_str().ok())
            .map(|s| s.to_string());
        let content_length = response.headers()
            .get("content-length")
            .and_then(|v| v.to_str().ok())
            .and_then(|s| s.parse().ok());
        
        let headers = response.headers()
            .iter()
            .filter_map(|(name, value)| {
                value.to_str().ok().map(|v| 
                    (name.to_string(), v.to_string())
                )
            })
            .collect();

        Self {
            status,
            duration,
            redirect_count,
            content_type,
            content_length,
            headers,
        }
    }
}

pub fn validate_performance(metrics: &ResponseMetrics, url: &str) -> Vec<Validation> {
    let mut validations = Vec::new();
    let selector = ""; // Performance validations don't target specific elements

    // Validate load time
    let duration_ms = metrics.duration.as_millis() as u64;
    if duration_ms > 5000 {
        validations.push(Validation::new_with_severity(
            ValidationRule::LoadTimeCritical(duration_ms),
            ValidationSeverity::Critical,
            format!("Page load time critical: {}ms", duration_ms),
            url.to_string(),
            selector.to_string(),
        ));
    } else if duration_ms > 2000 {
        validations.push(Validation::new_with_severity(
            ValidationRule::LoadTime(duration_ms),
            ValidationSeverity::Warning,
            format!("Page load time slow: {}ms", duration_ms),
            url.to_string(),
            selector.to_string(),
        ));
    }

    // Validate status code
    if metrics.status != 200 {
        let severity = if metrics.status >= 500 {
            ValidationSeverity::Critical
        } else if metrics.status >= 400 {
            ValidationSeverity::Error
        } else {
            ValidationSeverity::Warning
        };

        validations.push(Validation::new_with_severity(
            ValidationRule::StatusCode(metrics.status),
            severity,
            format!("Unexpected status code: {}", metrics.status),
            url.to_string(),
            selector.to_string(),
        ));
    }

    // Validate redirects
    if metrics.redirect_count > 2 {
        validations.push(Validation::new_with_severity(
            ValidationRule::RedirectCount(metrics.redirect_count),
            ValidationSeverity::Warning,
            format!("Too many redirects: {}", metrics.redirect_count),
            url.to_string(),
            selector.to_string(),
        ));
    }

    // Validate content type
    if let Some(content_type) = &metrics.content_type {
        if !content_type.contains("text/html") {
            validations.push(Validation::new_with_severity(
                ValidationRule::ContentType(content_type.clone()),
                ValidationSeverity::Error,
                format!("Unexpected content type: {}", content_type),
                url.to_string(),
                selector.to_string(),
            ));
        }
    } else {
        validations.push(Validation::new_with_severity(
            ValidationRule::HeaderMissing("content-type".to_string()),
            ValidationSeverity::Warning,
            "Missing content-type header".to_string(),
            url.to_string(),
            selector.to_string(),
        ));
    }

    // Validate response size
    if let Some(size) = metrics.content_length {
        if size > 5_000_000 { // 5MB
            validations.push(Validation::new_with_severity(
                ValidationRule::ResponseSize(size),
                ValidationSeverity::Warning,
                format!("Large response size: {} bytes", size),
                url.to_string(),
                selector.to_string(),
            ));
        }
    }

    // Check for modern compression support
    // let content_encoding = metrics.headers.iter()
    //     .find(|(k, _)| k.eq_ignore_ascii_case("content-encoding"))
    //     .map(|(_, v)| v.to_string());

    // let accepts_encoding = metrics.headers.iter()
    //     .find(|(k, _)| k.eq_ignore_ascii_case("accept-encoding"))
    //     .map(|(_, v)| v.to_string());

    // let has_modern_compression = content_encoding.as_ref()
    //     .map(|enc| enc.contains("br") || enc.contains("zstd") || enc.contains("gzip"))
    //     .unwrap_or(false);

    // disabling compression check as we cannot reliably get the compression headers
    // to be returned - nearly 100% false positive rate
    //
    // if !has_modern_compression {
    //     validations.push(Validation::new_with_severity(
    //         ValidationRule::CompressionMissing,
    //         ValidationSeverity::Warning,
    //         "Modern compression (Brotli/Zstandard/Gzip) not supported".to_string(),
    //         url.to_string(),
    //         format!("Content-Encoding: {:?}, Accept-Encoding: {:?}", content_encoding, accepts_encoding),
    //     ));
    // }

    // Validate security headers
    let required_headers = vec![
        ("x-content-type-options", ValidationSeverity::Info),
        ("strict-transport-security", ValidationSeverity::Warning),
    ];

    let headers_map: std::collections::HashMap<_, _> = metrics.headers
        .iter()
        .map(|(k, v)| (k.to_lowercase(), v))
        .collect();

    for (header, severity) in required_headers {
        if !headers_map.contains_key(header) {
            validations.push(Validation::new_with_severity(
                ValidationRule::HeaderMissing(header.to_string()),
                severity,
                format!("Missing security header: {}", header),
                url.to_string(),
                selector.to_string(),
            ));
        }
    }

    validations
}
