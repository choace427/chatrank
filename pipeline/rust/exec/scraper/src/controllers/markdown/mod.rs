pub mod htmltomd;
pub mod hash_manifest;

// Re-export the main functions for easier access
pub use htmltomd::{html_to_markdown, html_to_markdown_with_options, convert_table, create_shared_converter};
pub use hash_manifest::{MarkdownChunk, MarkdownManifest, split_markdown_into_chunks, generate_hash, create_markdown_manifest, create_markdown_manifest_from_file};
