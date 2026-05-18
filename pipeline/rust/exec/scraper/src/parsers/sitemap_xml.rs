use quick_xml::de::from_str;
use serde::Deserialize;
use chrono::{DateTime, Utc};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum SitemapError {
    #[error("XML parsing error: {0}")]
    XmlError(#[from] quick_xml::DeError),
    #[error("HTTP error: {0}")]
    HttpError(#[from] reqwest::Error),
    #[error("Invalid sitemap: {0}")]
    InvalidSitemap(String),
}

#[derive(Debug, Deserialize, Clone)]
#[serde(rename_all = "lowercase")]
pub struct Sitemap {
    #[serde(rename = "url", default)]
    pub urls: Vec<UrlEntry>,
    #[serde(rename = "sitemap", default)]
    pub sitemaps: Vec<SitemapEntry>,
}

#[derive(Debug, Deserialize, Clone)]
pub struct UrlEntry {
    #[serde(rename = "loc")]
    pub location: String,
    #[serde(rename = "lastmod", default)]
    pub last_modified: Option<DateTime<Utc>>,
    #[serde(rename = "changefreq", default)]
    pub change_frequency: Option<ChangeFrequency>,
    #[serde(default)]
    pub priority: Option<f32>,
}

#[derive(Debug, Deserialize, Clone)]
pub struct SitemapEntry {
    #[serde(rename = "loc")]
    pub location: String,
    #[serde(rename = "lastmod", default)]
    pub last_modified: Option<DateTime<Utc>>,
}

#[derive(Debug, Deserialize, Clone)]
#[serde(rename_all = "lowercase")]
pub enum ChangeFrequency {
    Always,
    Hourly,
    Daily,
    Weekly,
    Monthly,
    Yearly,
    Never,
}

impl Sitemap {
    pub fn parse(content: &str) -> Result<Self, SitemapError> {
        // Remove any potential BOM and whitespace
        let content = content.trim_start_matches('\u{feff}').trim();
        
        // Parse the XML content
        let sitemap = from_str(content)?;
        
        Ok(sitemap)
    }

    pub async fn fetch_and_parse(url: &str) -> Result<Self, SitemapError> {
        let client = reqwest::Client::new();
        let response = client.get(url)
            .send()
            .await?
            .error_for_status()?;
        
        let content = response.text().await?;
        Self::parse(&content)
    }

    pub fn is_index(&self) -> bool {
        !self.sitemaps.is_empty()
    }

    pub async fn fetch_all(&self) -> Result<Vec<Self>, SitemapError> {
        if !self.is_index() {
            return Ok(vec![self.clone()]);
        }

        let mut all_sitemaps = Vec::new();
        for sitemap in &self.sitemaps {
            match Self::fetch_and_parse(&sitemap.location).await {
                Ok(sitemap) => all_sitemaps.push(sitemap),
                Err(e) => eprintln!("Error fetching sitemap {}: {}", sitemap.location, e),
            }
        }

        Ok(all_sitemaps)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_url_sitemap() {
        let xml = r#"<?xml version="1.0" encoding="UTF-8"?>
            <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
                <url>
                    <loc>https://example.com/page1</loc>
                    <lastmod>2024-01-01T12:00:00Z</lastmod>
                    <changefreq>daily</changefreq>
                    <priority>0.8</priority>
                </url>
            </urlset>"#;

        let sitemap = Sitemap::parse(xml).unwrap();
        assert_eq!(sitemap.urls.len(), 1);
        assert_eq!(sitemap.urls[0].location, "https://example.com/page1");
        assert_eq!(sitemap.urls[0].priority, Some(0.8));
    }

    #[test]
    fn test_parse_sitemap_index() {
        let xml = r#"<?xml version="1.0" encoding="UTF-8"?>
            <sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
                <sitemap>
                    <loc>https://example.com/sitemap1.xml</loc>
                    <lastmod>2024-01-01T12:00:00Z</lastmod>
                </sitemap>
            </sitemapindex>"#;

        let sitemap = Sitemap::parse(xml).unwrap();
        assert_eq!(sitemap.sitemaps.len(), 1);
        assert_eq!(sitemap.sitemaps[0].location, "https://example.com/sitemap1.xml");
    }
}
