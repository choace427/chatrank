use serde::{Deserialize, Serialize};
use sha2::{Sha256, Digest};

/// Represents a chunk of markdown content with its hash
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MarkdownChunk {
    pub content: String,
    pub hash: String,
}

/// Represents a complete markdown document with content, hash, and chunks
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MarkdownManifest {
    pub content: String,
    pub content_hash: String,
    pub chunks: Vec<MarkdownChunk>,
}

/// Splits markdown content into chunks based on double newlines
/// 
/// # Arguments
/// 
/// * `markdown` - The markdown content to split
/// 
/// # Returns
/// 
/// * `Vec<String>` - A vector of markdown chunks
pub fn split_markdown_into_chunks(markdown: &str) -> Vec<String> {
    // Split on double newlines
    markdown.split("\n\n")
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .collect()
}

/// Generates a SHA-256 hash for a string
/// 
/// # Arguments
/// 
/// * `content` - The content to hash
/// 
/// # Returns
/// 
/// * `String` - The hexadecimal representation of the hash
pub fn generate_hash(content: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(content.as_bytes());
    let result = hasher.finalize();
    format!("{:x}", result)
}

/// Creates a markdown manifest from markdown content
/// 
/// # Arguments
/// 
/// * `markdown` - The markdown content to process
/// 
/// # Returns
/// 
/// * `MarkdownManifest` - The manifest containing content, hash, and chunks
pub fn create_markdown_manifest(markdown: &str) -> MarkdownManifest {
    // Generate hash for the entire content
    let content_hash = generate_hash(markdown);
    
    // Split content into chunks
    let chunk_strings = split_markdown_into_chunks(markdown);
    
    // Create chunk objects with content and hash
    let chunks = chunk_strings.iter()
        .map(|chunk| {
            let hash = generate_hash(chunk);
            MarkdownChunk {
                content: chunk.clone(),
                hash,
            }
        })
        .collect();
    
    // Create and return the manifest
    MarkdownManifest {
        content: markdown.to_string(),
        content_hash,
        chunks,
    }
}

/// Creates a markdown manifest from a file path
/// 
/// # Arguments
/// 
/// * `file_path` - Path to the markdown file
/// 
/// # Returns
/// 
/// * `Result<MarkdownManifest, std::io::Error>` - The manifest or an error
pub fn create_markdown_manifest_from_file(file_path: &str) -> Result<MarkdownManifest, std::io::Error> {
    // Read the file content
    let content = std::fs::read_to_string(file_path)?;
    
    // Create and return the manifest
    Ok(create_markdown_manifest(&content))
}
