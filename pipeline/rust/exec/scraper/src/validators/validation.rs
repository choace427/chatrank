use serde::{Deserialize, Serialize, Serializer};
use serde::ser::{SerializeStruct};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ValidationSeverity {
    Info,      // Informational, not a problem
    Warning,   // Potential issue
    Error,     // Definite issue
    Critical,  // Severe issue
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ValidationRule {
    // HTML Structure Rules
    ElementExists(String, String),           // Check if element exists
    ElementCount(usize),    // Check exact count of elements
    MaxElements(usize),     // Check max number of elements
    MinElements(usize),     // Check min number of elements
    TextContains(String),   // Check if element text contains string
    TextMatches(String),    // Check if element text exactly matches
    AttributeExists(String),// Check if attribute exists
    AttributeValue(String, String), // Check if attribute has specific value
    AttributeEmpty(String),

    // Performance Rules
    LoadTime(u64),          // Load time in milliseconds (warning threshold)
    LoadTimeCritical(u64),  // Load time in milliseconds (critical threshold)
    
    // Response Rules
    StatusCode(u16),        // Expected status code
    RedirectCount(usize),   // Number of redirects
    ContentType(String),    // Expected content type
    HeaderMissing(String),  // Missing required header
    HeaderInvalid(String),  // Invalid header value
    ResponseSize(usize),    // Response size in bytes (warning threshold)
    CompressionMissing,     // Modern compression not supported

    // Error Rules
    FetchError(String),     // Error fetching URL
    ParseError(String),     // Error parsing HTML
    NetworkError(String),   // Network-related error
    RobotsTxtError(String), // Error fetching/parsing robots.txt
    SitemapError(String),   // Error fetching/parsing sitemap

    // Open Graph Rules
    OGDescriptionLength(usize, usize), // Min and max length for description
    OGDuplicateContent,     // Title and description are too similar
    OGContainsUrl,          // Title or description contains a URL

    // Canonical URL Rules
    CanonicalMissing,       // No canonical URL found
    CanonicalNotInSitemap,  // Canonical URL not found in sitemap
    CanonicalMismatch,      // URL in sitemap with different canonical

    // JSON-LD Rules
    JsonLdMissing,          // No JSON-LD script found
    JsonLdInvalid,          // JSON-LD content is not valid JSON
    JsonLdSchemaInvalid,    // JSON-LD schema validation failed
    JsonLdContextMissing,   // Missing @context in JSON-LD
    JsonLdTypeMissing,      // Missing @type in JSON-LD

    // URL Structure Rules
    UrlInvalid,             // URL is not a valid URL
    UrlNonAsciiChars,       // URL contains non-ASCII characters that should be UTF-8 encoded
    UrlBrokenRelative,      // Relative URL cannot be resolved - too many '../' in path

    // Link Rules
    LinkMissingHref,        // Link tag is missing href attribute
    LinkAmbiguous,          // Link tag has ambiguous href attribute
    LinkAmbiguousRelative,  // Relative link without leading slash
    LinkInvalidResolution,  // Cannot resolve relative link to absolute

    // HTTP Status Rules
    HttpRedirectChainTooLong,  // More than 10 redirect hops
    HttpRedirectChainLong,    // 5-9 redirect hops
    HttpRedirectChainInfo,    // 1-4 redirect hops
    HttpSoft404,              // 200 status but content suggests error page
    HttpEmptyContent,         // 204 or empty response with 200
    HttpClientError,          // 4xx client errors
    HttpServerError,          // 5xx server errors
    HttpTooManyRequests,      // 429 status indicating server overload
    HttpWeakRedirect,         // 302 Found (temporary) redirect
    HttpPermanentRedirect,    // 301 Moved Permanently redirect
    HttpNotModified,         // 304 Not Modified response
    HttpMethodNotAllowed,    // 405 Method Not Allowed
    HttpRateLimited,         // Rate limiting headers present
    HttpContentTypeMismatch, // Content-Type doesn't match expected type

    // Network Error Rules
    NetworkTimeout,           // Connection timeout
    NetworkConnectionReset,   // Connection reset
    NetworkDnsError,          // DNS resolution failed
    NetworkFirewallBlock,     // Firewall blocking access

    // Robots Rules
    RobotsHeaderMissing,     // No X-Robots-Tag header found
    RobotsMetaMissing,       // No meta robots tag found
    RobotsInconsistent,      // Robots directives don't match robots.txt
    RobotsConflicting,       // Conflicting robots directives in headers/meta
    UrlLongId,              // URL contains long ID numbers instead of readable words
    UrlFragment,            // URL contains fragment to change content
    UrlUnderscore,          // URL uses underscores instead of hyphens
    UrlJoinedWords,         // URL has words joined together without separator
    UrlInvalidParams,       // URL uses non-standard parameter separators
    UrlComplexParams,       // URL has overly complex or redundant parameters
    UrlSessionId,           // URL contains session IDs
    UrlTrackingId,          // URL contains tracking IDs
    UrlInfiniteSpace,       // URL could generate infinite spaces (e.g., calendars)
    UrlCaseMismatch,        // URL has mixed case where server treats them the same
}

#[derive(Debug, Clone, Deserialize)]
pub struct Validation {
    pub rule: ValidationRule,
    pub severity: ValidationSeverity,
    pub message: String,
    pub url: String,
    pub selector: String,
    pub additional_context: String,
}

impl Serialize for Validation {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: Serializer,
    {
        let mut state = serializer.serialize_struct("Validation", 6)?;
        
        // Extract the rule name and metadata
        let (rule_name, rule_metadata) = match &self.rule {
            // Rules with associated data
            ValidationRule::ElementCount(count) => ("ElementCount", Some(serde_json::json!({ "count": count }))),
            ValidationRule::MaxElements(count) => ("MaxElements", Some(serde_json::json!({ "count": count }))),
            ValidationRule::MinElements(count) => ("MinElements", Some(serde_json::json!({ "count": count }))),
            ValidationRule::TextContains(text) => ("TextContains", Some(serde_json::json!({ "text": text }))),
            ValidationRule::TextMatches(text) => ("TextMatches", Some(serde_json::json!({ "text": text }))),
            ValidationRule::AttributeExists(attr) => ("AttributeExists", Some(serde_json::json!({ "attribute": attr }))),
            ValidationRule::AttributeValue(attr, value) => ("AttributeValue", Some(serde_json::json!({ "attribute": attr, "value": value }))),
            ValidationRule::AttributeEmpty(attr) => ("AttributeEmpty", Some(serde_json::json!({ "attribute": attr }))),
            ValidationRule::LoadTime(time) => ("LoadTime", Some(serde_json::json!({ "time_ms": time }))),
            ValidationRule::LoadTimeCritical(time) => ("LoadTimeCritical", Some(serde_json::json!({ "time_ms": time }))),
            ValidationRule::StatusCode(code) => ("StatusCode", Some(serde_json::json!({ "code": code }))),
            ValidationRule::RedirectCount(count) => ("RedirectCount", Some(serde_json::json!({ "count": count }))),
            ValidationRule::ContentType(content_type) => ("ContentType", Some(serde_json::json!({ "content_type": content_type }))),
            ValidationRule::HeaderMissing(header) => ("HeaderMissing", Some(serde_json::json!({ "header": header }))),
            ValidationRule::HeaderInvalid(header) => ("HeaderInvalid", Some(serde_json::json!({ "header": header }))),
            ValidationRule::ResponseSize(size) => ("ResponseSize", Some(serde_json::json!({ "size": size }))),
            ValidationRule::FetchError(error) => ("FetchError", Some(serde_json::json!({ "error": error }))),
            ValidationRule::ParseError(error) => ("ParseError", Some(serde_json::json!({ "error": error }))),
            ValidationRule::NetworkError(error) => ("NetworkError", Some(serde_json::json!({ "error": error }))),
            ValidationRule::RobotsTxtError(error) => ("RobotsTxtError", Some(serde_json::json!({ "error": error }))),
            ValidationRule::SitemapError(error) => ("SitemapError", Some(serde_json::json!({ "error": error }))),
            ValidationRule::OGDescriptionLength(min, max) => ("OGDescriptionLength", Some(serde_json::json!({ "min": min, "max": max }))),
            ValidationRule::ElementExists(selector, element_description) => ("ElementExists", Some(serde_json::json!({ "selector": selector, "element_description": element_description }))),

            // Rules without associated data
            ValidationRule::CompressionMissing => ("CompressionMissing", None),
            ValidationRule::OGDuplicateContent => ("OGDuplicateContent", None),
            ValidationRule::OGContainsUrl => ("OGContainsUrl", None),
            ValidationRule::CanonicalMissing => ("CanonicalMissing", None),
            ValidationRule::CanonicalNotInSitemap => ("CanonicalNotInSitemap", None),
            ValidationRule::CanonicalMismatch => ("CanonicalMismatch", None),
            ValidationRule::JsonLdMissing => ("JsonLdMissing", None),
            ValidationRule::JsonLdInvalid => ("JsonLdInvalid", None),
            ValidationRule::JsonLdSchemaInvalid => ("JsonLdSchemaInvalid", None),
            ValidationRule::JsonLdContextMissing => ("JsonLdContextMissing", None),
            ValidationRule::JsonLdTypeMissing => ("JsonLdTypeMissing", None),
            ValidationRule::UrlInvalid => ("UrlInvalid", None),
            ValidationRule::UrlNonAsciiChars => ("UrlNonAsciiChars", None),
            ValidationRule::UrlBrokenRelative => ("UrlBrokenRelative", None),
            ValidationRule::LinkMissingHref => ("LinkMissingHref", None),
            ValidationRule::LinkAmbiguous => ("LinkAmbiguous", None),
            ValidationRule::LinkAmbiguousRelative => ("LinkAmbiguousRelative", None),
            ValidationRule::LinkInvalidResolution => ("LinkInvalidResolution", None),
            ValidationRule::HttpRedirectChainTooLong => ("HttpRedirectChainTooLong", None),
            ValidationRule::HttpRedirectChainLong => ("HttpRedirectChainLong", None),
            ValidationRule::HttpRedirectChainInfo => ("HttpRedirectChainInfo", None),
            ValidationRule::HttpSoft404 => ("HttpSoft404", None),
            ValidationRule::HttpEmptyContent => ("HttpEmptyContent", None),
            ValidationRule::HttpClientError => ("HttpClientError", None),
            ValidationRule::HttpServerError => ("HttpServerError", None),
            ValidationRule::HttpTooManyRequests => ("HttpTooManyRequests", None),
            ValidationRule::HttpWeakRedirect => ("HttpWeakRedirect", None),
            ValidationRule::HttpPermanentRedirect => ("HttpPermanentRedirect", None),
            ValidationRule::HttpNotModified => ("HttpNotModified", None),
            ValidationRule::HttpMethodNotAllowed => ("HttpMethodNotAllowed", None),
            ValidationRule::HttpRateLimited => ("HttpRateLimited", None),
            ValidationRule::HttpContentTypeMismatch => ("HttpContentTypeMismatch", None),
            ValidationRule::NetworkTimeout => ("NetworkTimeout", None),
            ValidationRule::NetworkConnectionReset => ("NetworkConnectionReset", None),
            ValidationRule::NetworkDnsError => ("NetworkDnsError", None),
            ValidationRule::NetworkFirewallBlock => ("NetworkFirewallBlock", None),
            ValidationRule::RobotsHeaderMissing => ("RobotsHeaderMissing", None),
            ValidationRule::RobotsMetaMissing => ("RobotsMetaMissing", None),
            ValidationRule::RobotsInconsistent => ("RobotsInconsistent", None),
            ValidationRule::RobotsConflicting => ("RobotsConflicting", None),
            ValidationRule::UrlLongId => ("UrlLongId", None),
            ValidationRule::UrlFragment => ("UrlFragment", None),
            ValidationRule::UrlUnderscore => ("UrlUnderscore", None),
            ValidationRule::UrlJoinedWords => ("UrlJoinedWords", None),
            ValidationRule::UrlInvalidParams => ("UrlInvalidParams", None),
            ValidationRule::UrlComplexParams => ("UrlComplexParams", None),
            ValidationRule::UrlSessionId => ("UrlSessionId", None),
            ValidationRule::UrlTrackingId => ("UrlTrackingId", None),
            ValidationRule::UrlInfiniteSpace => ("UrlInfiniteSpace", None),
            ValidationRule::UrlCaseMismatch => ("UrlCaseMismatch", None),
        };
        
        state.serialize_field("rule", rule_name)?;
        if let Some(metadata) = rule_metadata {
            state.serialize_field("rule_metadata", &metadata)?;
        }
        state.serialize_field("severity", &self.severity)?;
        state.serialize_field("message", &self.message)?;
        state.serialize_field("url", &self.url)?;
        state.serialize_field("selector", &self.selector)?;
        state.serialize_field("additional_context", &self.additional_context)?;
        
        state.end()
    }
}

impl Validation {
    pub fn new_with_severity(
        rule: ValidationRule,
        severity: ValidationSeverity,
        additional_context: String,
        url: String,
        selector: String,
    ) -> Self {
        let message = match &rule {
            ValidationRule::ElementExists(element, element_description) => format!("Missing {} '{}'", element_description, element),
            ValidationRule::ElementCount(count) => format!("Expected exactly {} elements", count),
            ValidationRule::MaxElements(max) => format!("Expected at most {} elements", max),
            ValidationRule::MinElements(min) => format!("Expected at least {} elements", min),
            ValidationRule::TextContains(text) => format!("Text does not contain '{}'", text),
            ValidationRule::TextMatches(text) => format!("Text does not match '{}'", text),
            ValidationRule::AttributeExists(attr) => format!("Missing attribute '{}'", attr),
            ValidationRule::AttributeValue(attr, val) => format!("Attribute '{}' does not have value '{}'", attr, val),
            ValidationRule::AttributeEmpty(attr) => format!("Attribute '{}' is empty", attr),
            ValidationRule::LoadTime(ms) => format!("Page load time exceeds {} ms", ms),
            ValidationRule::LoadTimeCritical(ms) => format!("Critical: Page load time exceeds {} ms", ms),
            ValidationRule::StatusCode(code) => format!("Unexpected status code {}", code),
            ValidationRule::RedirectCount(count) => format!("Too many redirects ({})", count),
            ValidationRule::ContentType(ctype) => format!("Unexpected content type '{}'", ctype),
            ValidationRule::HeaderMissing(header) => format!("Missing header '{}'", header),
            ValidationRule::HeaderInvalid(header) => format!("Invalid header '{}'", header),
            ValidationRule::ResponseSize(size) => format!("Response size exceeds {} bytes", size),
            ValidationRule::CompressionMissing => "Response is not compressed".to_string(),
            ValidationRule::FetchError(err) => format!("Error fetching URL: {}", err),
            ValidationRule::ParseError(err) => format!("Error parsing HTML: {}", err),
            ValidationRule::NetworkError(err) => format!("Network error: {}", err),
            ValidationRule::RobotsTxtError(err) => format!("Error with robots.txt: {}", err),
            ValidationRule::SitemapError(err) => format!("Error with sitemap: {}", err),
            ValidationRule::OGDescriptionLength(min, max) => format!("OG description length not between {} and {}", min, max),
            ValidationRule::OGDuplicateContent => "OG title and description are too similar".to_string(),
            ValidationRule::OGContainsUrl => "OG content contains URL".to_string(),
            ValidationRule::CanonicalMissing => "No canonical URL found".to_string(),
            ValidationRule::CanonicalNotInSitemap => "Canonical URL not in sitemap".to_string(),
            ValidationRule::CanonicalMismatch => "Canonical URL mismatch".to_string(),
            ValidationRule::JsonLdMissing => "No JSON-LD script found".to_string(),
            ValidationRule::JsonLdInvalid => "Invalid JSON-LD content".to_string(),
            ValidationRule::JsonLdSchemaInvalid => "JSON-LD schema validation failed".to_string(),
            ValidationRule::JsonLdContextMissing => "Missing @context in JSON-LD".to_string(),
            ValidationRule::JsonLdTypeMissing => "Missing @type in JSON-LD".to_string(),
            ValidationRule::UrlInvalid => "Invalid URL".to_string(),
            ValidationRule::UrlNonAsciiChars => "URL contains non-ASCII characters".to_string(),
            ValidationRule::LinkMissingHref => "Link is missing href attribute".to_string(),
            ValidationRule::LinkAmbiguous => "Link has ambiguous href attribute".to_string(),
            ValidationRule::LinkAmbiguousRelative => "Relative link without leading slash".to_string(),
            ValidationRule::LinkInvalidResolution => "Cannot resolve relative link to absolute".to_string(),
            ValidationRule::UrlBrokenRelative => "Cannot resolve relative URL - too many '../' in path".to_string(),
            ValidationRule::HttpRedirectChainTooLong => "Too many redirect hops (>10)".to_string(),
            ValidationRule::HttpRedirectChainLong => "Many redirect hops (5-9)".to_string(),
            ValidationRule::HttpRedirectChainInfo => "Multiple redirect hops (1-4)".to_string(),
            ValidationRule::HttpSoft404 => "Soft 404 detected".to_string(),
            ValidationRule::HttpEmptyContent => "Empty response".to_string(),
            ValidationRule::HttpClientError => "Client error".to_string(),
            ValidationRule::HttpServerError => "Server error".to_string(),
            ValidationRule::HttpTooManyRequests => "Server overloaded".to_string(),
            ValidationRule::HttpWeakRedirect => "Temporary redirect".to_string(),
            ValidationRule::HttpPermanentRedirect => "Permanent redirect".to_string(),
            ValidationRule::HttpNotModified => "Not modified".to_string(),
            ValidationRule::HttpMethodNotAllowed => "Method not allowed".to_string(),
            ValidationRule::HttpRateLimited => "Rate limited".to_string(),
            ValidationRule::HttpContentTypeMismatch => "Content type mismatch".to_string(),
            ValidationRule::NetworkTimeout => "Connection timeout".to_string(),
            ValidationRule::NetworkConnectionReset => "Connection reset".to_string(),
            ValidationRule::NetworkDnsError => "DNS resolution failed".to_string(),
            ValidationRule::NetworkFirewallBlock => "Firewall blocking access".to_string(),
            ValidationRule::RobotsHeaderMissing => "Missing X-Robots-Tag header".to_string(),
            ValidationRule::RobotsMetaMissing => "Missing meta robots tag".to_string(),
            ValidationRule::RobotsInconsistent => "Inconsistent robots directives".to_string(),
            ValidationRule::RobotsConflicting => "Conflicting robots directives".to_string(),
            ValidationRule::UrlLongId => "URL contains long ID numbers".to_string(),
            ValidationRule::UrlFragment => "URL contains fragment".to_string(),
            ValidationRule::UrlUnderscore => "URL uses underscores".to_string(),
            ValidationRule::UrlJoinedWords => "URL has joined words".to_string(),
            ValidationRule::UrlInvalidParams => "URL has invalid parameters".to_string(),
            ValidationRule::UrlComplexParams => "URL has complex parameters".to_string(),
            ValidationRule::UrlSessionId => "URL contains session ID".to_string(),
            ValidationRule::UrlTrackingId => "URL contains tracking ID".to_string(),
            ValidationRule::UrlInfiniteSpace => "URL could generate infinite spaces".to_string(),
            ValidationRule::UrlCaseMismatch => "URL has case mismatch".to_string(),
        };

        Self {
            rule,
            severity,
            message,
            url,
            selector,
            additional_context,
        }
    }

    pub fn new(rule: ValidationRule, message: String, url: String, selector: String) -> Self {
        Self::new_with_severity(rule, ValidationSeverity::Error, message, url, selector)
    }
}
