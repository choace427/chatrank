use reqwest::Client;
use std::time::{Duration, Instant};
use crate::validators::ResponseMetrics;

#[derive(Debug)]
pub struct BinaryResponse {
    pub data: Vec<u8>,
    pub content_type: String,
    pub metrics: ResponseMetrics,
}

/// Fetches binary content from a URL with performance metrics
pub async fn fetch_binary(url: &str) -> Result<BinaryResponse, String> {
    // Create a client with reasonable timeout
    let client = Client::builder()
        .timeout(Duration::from_secs(10))
        .gzip(true)
        .brotli(true)
        .zstd(true)
        .build()
        .map_err(|e| format!("Failed to create HTTP client: {}", e))?;

    // Start timing the request
    let start_time = Instant::now();
    
    // Use reqwest to fetch the binary content with custom headers
    match client.get(url)
        .header(reqwest::header::USER_AGENT, "ChatRankBot")
        .send()
        .await {
            Ok(response) => {
                // Calculate duration
                let duration = start_time.elapsed();
                
                // Create metrics from response
                let metrics = ResponseMetrics::from_response(&response, duration);
                
                if response.status().is_success() {
                    // Get content type
                    let content_type = response.headers()
                        .get(reqwest::header::CONTENT_TYPE)
                        .and_then(|v| v.to_str().ok())
                        .unwrap_or("application/octet-stream")
                        .to_string();
                    
                    match response.bytes().await {
                        Ok(bytes) => Ok(BinaryResponse {
                            data: bytes.to_vec(),
                            content_type,
                            metrics,
                        }),
                        Err(err) => Err(format!("Failed to read response body: {}", err))
                    }
                } else {
                    Err(format!("Request failed with status: {}", response.status()))
                }
            },
            Err(err) => Err(format!("Request error: {}", err))
        }
}
