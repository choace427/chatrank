use crate::parsers::html::HtmlDocument;
use crate::validators::validation::{Validation, ValidationRule, ValidationSeverity};
use crate::validators::ResponseMetrics;

#[derive(Debug, Clone, PartialEq)]
struct RobotsDirectives {
    noindex: bool,
    nofollow: bool,
    none: bool,
    all: bool,
}

impl Default for RobotsDirectives {
    fn default() -> Self {
        Self {
            noindex: false,
            nofollow: false,
            none: false,
            all: true,
        }
    }
}

impl RobotsDirectives {
    fn from_str(directives: &str) -> Self {
        let mut result = Self::default();
        let parts: Vec<String> = directives.split(',').map(|s| s.trim().to_lowercase()).collect();
        
        for part in parts {
            match part.as_ref() {
                "noindex" => result.noindex = true,
                "nofollow" => result.nofollow = true,
                "none" => {
                    result.none = true;
                    result.all = false;
                },
                "all" => {
                    result.all = true;
                    result.none = false;
                },
                _ => ()
            }
        }

        result
    }
}

pub fn validate_robots(
    doc: &HtmlDocument,
    url: &str,
    metrics: &ResponseMetrics,
    robots_txt_allowed: bool,
) -> Vec<Validation> {
    let mut validations = Vec::new();
    let mut header_directives = None;
    let mut meta_directives = None;

    // Check X-Robots-Tag header
    let header_value = metrics.headers.iter()
        .find(|(k, _)| k.eq_ignore_ascii_case("x-robots-tag"))
        .map(|(_, v)| v);

    if let Some(header) = header_value {
        header_directives = Some(RobotsDirectives::from_str(header));
    } else {
        validations.push(Validation::new_with_severity(
            ValidationRule::RobotsHeaderMissing,
            ValidationSeverity::Info,
            "No X-Robots-Tag header found".to_string(),
            url.to_string(),
            url.to_string(),
        ));
    }

    // Check meta robots tag
    if let Ok(meta_robots) = doc.select("meta[name='robots']") {
        if let Some(content) = meta_robots.first().and_then(|tag| {
            if tag.contains("content=\"") {
                Some(tag.split("content=\"").nth(1)?.split('"').next()?)
            } else if tag.contains("content='") {
                Some(tag.split("content='").nth(1)?.split('\'').next()?)
            } else {
                None
            }
        }) {
            meta_directives = Some(RobotsDirectives::from_str(content));
        }
    }

    if meta_directives.is_none() {
        validations.push(Validation::new_with_severity(
            ValidationRule::RobotsMetaMissing,
            ValidationSeverity::Info,
            "No meta robots tag found".to_string(),
            url.to_string(),
            url.to_string(),
        ));
    }

    // Check for consistency between robots.txt and other directives
    let robots_txt_directives = RobotsDirectives {
        noindex: !robots_txt_allowed,
        nofollow: false,
        none: !robots_txt_allowed,
        all: robots_txt_allowed,
    };

    // Check header consistency with robots.txt
    if let Some(header_dirs) = &header_directives {
        if header_dirs.noindex != robots_txt_directives.noindex 
           || header_dirs.none != robots_txt_directives.none {
            validations.push(Validation::new_with_severity(
                ValidationRule::RobotsInconsistent,
                ValidationSeverity::Warning,
                "X-Robots-Tag header directives don't match robots.txt rules".to_string(),
                url.to_string(),
                url.to_string(),
            ));
        }
    }

    // Check meta consistency with robots.txt
    if let Some(meta_dirs) = &meta_directives {
        if meta_dirs.noindex != robots_txt_directives.noindex 
           || meta_dirs.none != robots_txt_directives.none {
            validations.push(Validation::new_with_severity(
                ValidationRule::RobotsInconsistent,
                ValidationSeverity::Warning,
                "Meta robots directives don't match robots.txt rules".to_string(),
                url.to_string(),
                url.to_string(),
            ));
        }
    }

    // Check for conflicts between header and meta directives
    if let (Some(header_dirs), Some(meta_dirs)) = (&header_directives, &meta_directives) {
        if header_dirs.noindex != meta_dirs.noindex 
           || header_dirs.nofollow != meta_dirs.nofollow 
           || header_dirs.none != meta_dirs.none 
           || header_dirs.all != meta_dirs.all {
            validations.push(Validation::new_with_severity(
                ValidationRule::RobotsConflicting,
                ValidationSeverity::Error,
                "Conflicting robots directives between X-Robots-Tag header and meta robots tag".to_string(),
                url.to_string(),
                url.to_string(),
            ));
        }
    }

    validations
}
