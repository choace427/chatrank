use reqwest::Client;
use std::time::{Duration, Instant};
use crate::validators::ResponseMetrics;

#[derive(Debug)]
pub struct HtmlResponse {
    pub html: String,
    pub metrics: ResponseMetrics,
}

/// Fetches HTML content from a URL with performance metrics
pub async fn fetch_html(url: &str) -> Result<HtmlResponse, String> {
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
    
    // Use reqwest to fetch the URL with custom headers
    // Note: reqwest automatically adds Accept-Encoding based on the enabled features
    // and handles decompression transparently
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
                  
                  match response.text().await {
                      Ok(html) => Ok(HtmlResponse {
                          html,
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
