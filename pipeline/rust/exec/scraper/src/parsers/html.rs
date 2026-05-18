use scraper::{Html, Selector};
use std::error::Error;
use thiserror::Error;

#[derive(Debug, Error)]
pub enum HtmlError {
    #[error("HTML parsing error: {0}")]
    ParseError(String),
    #[error("HTTP error: {0}")]
    HttpError(#[from] reqwest::Error),
}

#[derive(Debug)]
pub struct HtmlDocument {
    pub document: Html,
}

impl HtmlDocument {
    pub fn new(document: Html) -> Self {
        HtmlDocument { document }
    }

    pub fn parse(content: &str) -> Result<Self, HtmlError> {
        let document = Html::parse_document(content);
        Ok(Self::new(document))
    }

    pub async fn fetch_and_parse(url: &str) -> Result<Self, Box<dyn Error>> {
        let client = reqwest::Client::new();
        let response = client.get(url)
            .send()
            .await?
            .error_for_status()?;

        let content = response.text().await?;
        Ok(Self::parse(&content)?)
    }

    pub fn select(&self, selector: &str) -> Result<Vec<String>, HtmlError> {
        match Selector::parse(selector) {
            Ok(selector) => Ok(self.document.select(&selector)
                .map(|element| element.html())
                .collect()),
            Err(e) => Err(HtmlError::ParseError(e.to_string())),
        }
    }

    pub fn get_text(&self) -> String {
        self.document.root_element()
            .text()
            .collect::<Vec<_>>()
            .join(" ")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_html() {
        let html = r#"<html><body><h1>Hello</h1><p>World</p></body></html>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        assert_eq!(doc.get_text().trim(), "Hello World");
    }

    #[test]
    fn test_select_elements() {
        let html = r#"<div><p class="test">P1</p><p>P2</p></div>"#;
        let doc = HtmlDocument::parse(html).unwrap();
        let paragraphs = doc.select(".test").unwrap();
        assert_eq!(paragraphs.len(), 1);
        assert!(paragraphs[0].contains("P1"));
    }
}