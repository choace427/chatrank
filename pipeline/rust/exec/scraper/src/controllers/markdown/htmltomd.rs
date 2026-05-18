use htmd::HtmlToMarkdown;
use std::sync::Arc;

/// Converts HTML string to Markdown format
/// 
/// # Arguments
/// 
/// * `html` - Raw HTML string to convert
/// 
/// # Returns
/// 
/// * `Result<String, String>` - Markdown string or error message
pub fn html_to_markdown(html: &str) -> Result<String, String> {
    // Create a converter with default options
    let converter = HtmlToMarkdown::new();
    
    // Convert HTML to Markdown
    converter.convert(html).map_err(|e| e.to_string())
}

/// Converts HTML string to Markdown with custom options
/// 
/// # Arguments
/// 
/// * `html` - Raw HTML string to convert
/// * `skip_tags` - Optional list of tags to skip during conversion
/// 
/// # Returns
/// 
/// * `Result<String, String>` - Markdown string or error message
pub fn html_to_markdown_with_options(html: &str, skip_tags: Option<Vec<&str>>) -> Result<String, String> {
    // Create a builder
    let mut builder = HtmlToMarkdown::builder();
    
    // Add skip tags if provided
    if let Some(tags) = skip_tags {
        builder = builder.skip_tags(tags);
    }
    
    // Build the converter
    let converter = builder.build();
    
    // Convert HTML to Markdown
    converter.convert(html).map_err(|e| e.to_string())
}

/// Creates a thread-safe HTML to Markdown converter that can be shared between threads
/// 
/// # Returns
/// 
/// * `Arc<HtmlToMarkdown>` - Thread-safe converter
pub fn create_shared_converter() -> Arc<HtmlToMarkdown> {
    Arc::new(HtmlToMarkdown::new())
}

/// Converts HTML tables to Markdown tables
/// 
/// This function is specifically optimized for table conversion
/// 
/// # Arguments
/// 
/// * `html_table` - HTML table string
/// 
/// # Returns
/// 
/// * `Result<String, String>` - Markdown table or error message
pub fn convert_table(html_table: &str) -> Result<String, String> {
    // htmd handles tables automatically with default settings
    html_to_markdown(html_table)
}
