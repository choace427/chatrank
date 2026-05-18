use crate::parsers::html::HtmlDocument;
use serde::{Deserialize, Serialize};
use scraper::Selector;
use std::collections::HashMap;
use serde_json::{Value as JsonValue};

/// Structure representing Open Graph metadata
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct OpenGraph {
    pub title: Option<String>,
    pub description: Option<String>,
    pub url: Option<String>,
    pub image: Option<String>,
    pub image_width: Option<String>,
    pub image_height: Option<String>,
    pub image_alt: Option<String>,
    pub site_name: Option<String>,
    pub type_value: Option<String>,
    pub locale: Option<String>,
    pub locale_alternate: Vec<String>,
    pub video: Option<String>,
    pub audio: Option<String>,
    pub determiner: Option<String>,
    pub additional: HashMap<String, String>, // For any other OG tags not explicitly defined
}

/// Structure representing Twitter Card metadata
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct TwitterCard {
    pub card: Option<String>,
    pub site: Option<String>,
    pub creator: Option<String>,
    pub title: Option<String>,
    pub description: Option<String>,
    pub image: Option<String>,
    pub image_alt: Option<String>,
    pub player: Option<String>,
    pub additional: HashMap<String, String>, // For any other Twitter Card tags
}

/// Structure representing basic HTML metadata
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct BasicMetadata {
    pub title: Option<String>,
    pub description: Option<String>,
    pub canonical_url: Option<String>,
    pub robots: Option<String>,
    pub viewport: Option<String>,
    pub charset: Option<String>,
    pub author: Option<String>,
    pub keywords: Vec<String>,
    pub additional: HashMap<String, String>, // For any other basic meta tags
}

/// Structure representing language alternatives
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct LanguageAlternatives {
    pub default_language: Option<String>,
    pub alternatives: Vec<LanguageLink>,
}

/// Structure representing a language alternative link
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LanguageLink {
    pub href: String,
    pub hreflang: String,
}

/// Structure representing favicon and icon information
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct IconInfo {
    pub favicon: Option<String>,
    pub apple_touch_icon: Option<String>,
    pub icons: Vec<Icon>,
}

/// Structure representing an icon with size information
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Icon {
    pub href: String,
    pub sizes: Option<String>,
    pub type_value: Option<String>,
    pub rel: String,
}

/// Structure representing common metadata across different formats
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct CommonMetadata {
    pub title: Option<String>,
    pub description: Option<String>,
    pub url: Option<String>,
    pub image: Option<String>,
    pub site_name: Option<String>,
    pub favicon: Option<String>,
    pub language: Option<String>,
}

/// Structure representing page metadata
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct PageMetadata {
    pub open_graph: OpenGraph,
    pub twitter_card: TwitterCard,
    pub basic: BasicMetadata,
    pub language_alternatives: LanguageAlternatives,
    pub icons: IconInfo,
    pub json_ld: Vec<JsonValue>,
    pub common: CommonMetadata,
}

/// Extract Open Graph metadata from HTML content
pub fn extract_open_graph(document: &HtmlDocument) -> OpenGraph {
    let meta_selector = Selector::parse("meta[property^='og:'], meta[property^='og.']").unwrap();
    
    let mut og = OpenGraph::default();
    let mut additional = HashMap::new();
    
    for element in document.document.select(&meta_selector) {
        if let (Some(property), Some(content)) = (element.value().attr("property"), element.value().attr("content")) {
            let property = property.trim().to_lowercase();
            
            match property.as_str() {
                "og:title" => og.title = Some(content.to_string()),
                "og:description" => og.description = Some(content.to_string()),
                "og:url" => og.url = Some(content.to_string()),
                "og:image" => og.image = Some(content.to_string()),
                "og:image:width" => og.image_width = Some(content.to_string()),
                "og:image:height" => og.image_height = Some(content.to_string()),
                "og:image:alt" => og.image_alt = Some(content.to_string()),
                "og:site_name" => og.site_name = Some(content.to_string()),
                "og:type" => og.type_value = Some(content.to_string()),
                "og:locale" => og.locale = Some(content.to_string()),
                "og:locale:alternate" => og.locale_alternate.push(content.to_string()),
                "og:video" => og.video = Some(content.to_string()),
                "og:audio" => og.audio = Some(content.to_string()),
                "og:determiner" => og.determiner = Some(content.to_string()),
                _ => {
                    // Store any other OG tags in the additional map
                    additional.insert(property.to_string(), content.to_string());
                }
            }
        }
    }
    
    og.additional = additional;
    og
}

/// Extract Twitter Card metadata from HTML content
pub fn extract_twitter_card(document: &HtmlDocument) -> TwitterCard {
    let meta_selector = Selector::parse("meta[name^='twitter:']").unwrap();
    
    let mut twitter = TwitterCard::default();
    let mut additional = HashMap::new();
    
    for element in document.document.select(&meta_selector) {
        if let (Some(name), Some(content)) = (element.value().attr("name"), element.value().attr("content")) {
            let name = name.trim().to_lowercase();
            
            match name.as_str() {
                "twitter:card" => twitter.card = Some(content.to_string()),
                "twitter:site" => twitter.site = Some(content.to_string()),
                "twitter:creator" => twitter.creator = Some(content.to_string()),
                "twitter:title" => twitter.title = Some(content.to_string()),
                "twitter:description" => twitter.description = Some(content.to_string()),
                "twitter:image" => twitter.image = Some(content.to_string()),
                "twitter:image:alt" => twitter.image_alt = Some(content.to_string()),
                "twitter:player" => twitter.player = Some(content.to_string()),
                _ => {
                    // Store any other Twitter Card tags
                    additional.insert(name.to_string(), content.to_string());
                }
            }
        }
    }
    
    twitter.additional = additional;
    twitter
}

/// Extract basic HTML metadata
pub fn extract_basic_metadata(document: &HtmlDocument) -> BasicMetadata {
    let mut basic = BasicMetadata::default();
    let mut additional = HashMap::new();
    
    // Extract title from <title> tag
    let title_selector = Selector::parse("title").unwrap();
    if let Some(title_element) = document.document.select(&title_selector).next() {
        basic.title = Some(title_element.text().collect::<Vec<_>>().join("").trim().to_string());
    }
    
    // Extract meta tags
    let meta_selector = Selector::parse("meta[name], meta[http-equiv]").unwrap();
    for element in document.document.select(&meta_selector) {
        if let Some(content) = element.value().attr("content") {
            if let Some(name) = element.value().attr("name") {
                let name = name.trim().to_lowercase();
                
                match name.as_str() {
                    "description" => basic.description = Some(content.to_string()),
                    "robots" => basic.robots = Some(content.to_string()),
                    "viewport" => basic.viewport = Some(content.to_string()),
                    "author" => basic.author = Some(content.to_string()),
                    "keywords" => {
                        // Split keywords by comma and trim
                        let keywords: Vec<String> = content
                            .split(',')
                            .map(|k| k.trim().to_string())
                            .filter(|k| !k.is_empty())
                            .collect();
                        basic.keywords = keywords;
                    },
                    _ => {
                        // Store any other meta tags
                        additional.insert(name.to_string(), content.to_string());
                    }
                }
            } else if let Some(http_equiv) = element.value().attr("http-equiv") {
                let http_equiv = http_equiv.trim().to_lowercase();
                if http_equiv == "content-type" {
                    if let Some(charset) = content.to_lowercase().find("charset=") {
                        let charset_value = content[(charset + 8)..].trim().to_string();
                        basic.charset = Some(charset_value);
                    }
                }
            }
        }
    }
    
    // Extract canonical URL
    let canonical_selector = Selector::parse("link[rel='canonical']").unwrap();
    if let Some(canonical) = document.document.select(&canonical_selector).next() {
        if let Some(href) = canonical.value().attr("href") {
            basic.canonical_url = Some(href.to_string());
        }
    }
    
    // Extract charset from meta charset
    let charset_selector = Selector::parse("meta[charset]").unwrap();
    if let Some(charset_element) = document.document.select(&charset_selector).next() {
        if let Some(charset) = charset_element.value().attr("charset") {
            basic.charset = Some(charset.to_string());
        }
    }
    
    basic.additional = additional;
    basic
}

/// Extract language alternatives
pub fn extract_language_alternatives(document: &HtmlDocument) -> LanguageAlternatives {
    let mut language_alternatives = LanguageAlternatives::default();
    let mut alternatives = Vec::new();
    
    // Extract default language from html tag
    let html_selector = Selector::parse("html[lang]").unwrap();
    if let Some(html_element) = document.document.select(&html_selector).next() {
        if let Some(lang) = html_element.value().attr("lang") {
            language_alternatives.default_language = Some(lang.to_string());
        }
    }
    
    // Extract alternate language links
    let alternate_selector = Selector::parse("link[rel='alternate'][hreflang]").unwrap();
    for element in document.document.select(&alternate_selector) {
        if let (Some(href), Some(hreflang)) = (element.value().attr("href"), element.value().attr("hreflang")) {
            alternatives.push(LanguageLink {
                href: href.to_string(),
                hreflang: hreflang.to_string(),
            });
        }
    }
    
    language_alternatives.alternatives = alternatives;
    language_alternatives
}

/// Extract favicon and icon information
pub fn extract_icon_info(document: &HtmlDocument) -> IconInfo {
    let mut icon_info = IconInfo::default();
    let mut icons = Vec::new();
    
    // Extract favicon
    let favicon_selector = Selector::parse("link[rel='icon'], link[rel='shortcut icon']").unwrap();
    if let Some(favicon) = document.document.select(&favicon_selector).next() {
        if let Some(href) = favicon.value().attr("href") {
            icon_info.favicon = Some(href.to_string());
            
            // Add to icons list as well
            icons.push(Icon {
                href: href.to_string(),
                sizes: favicon.value().attr("sizes").map(String::from),
                type_value: favicon.value().attr("type").map(String::from),
                rel: favicon.value().attr("rel").unwrap_or("icon").to_string(),
            });
        }
    }
    
    // Extract Apple touch icon
    let apple_icon_selector = Selector::parse("link[rel='apple-touch-icon']").unwrap();
    if let Some(apple_icon) = document.document.select(&apple_icon_selector).next() {
        if let Some(href) = apple_icon.value().attr("href") {
            icon_info.apple_touch_icon = Some(href.to_string());
            
            // Add to icons list as well
            icons.push(Icon {
                href: href.to_string(),
                sizes: apple_icon.value().attr("sizes").map(String::from),
                type_value: apple_icon.value().attr("type").map(String::from),
                rel: "apple-touch-icon".to_string(),
            });
        }
    }
    
    // Extract all other icon links
    let all_icons_selector = Selector::parse("link[rel='icon'], link[rel='shortcut icon'], link[rel='apple-touch-icon'], link[rel='apple-touch-icon-precomposed']").unwrap();
    for icon in document.document.select(&all_icons_selector) {
        if let Some(href) = icon.value().attr("href") {
            // Check if this icon is already in our list (to avoid duplicates)
            let already_added = icons.iter().any(|i| i.href == href);
            
            if !already_added {
                icons.push(Icon {
                    href: href.to_string(),
                    sizes: icon.value().attr("sizes").map(String::from),
                    type_value: icon.value().attr("type").map(String::from),
                    rel: icon.value().attr("rel").unwrap_or("icon").to_string(),
                });
            }
        }
    }
    
    icon_info.icons = icons;
    icon_info
}

/// Extract JSON-LD structured data
pub fn extract_json_ld(document: &HtmlDocument) -> Vec<JsonValue> {
    let mut json_ld_data = Vec::new();
    
    let script_selector = Selector::parse("script[type='application/ld+json']").unwrap();
    for script in document.document.select(&script_selector) {
        let json_text = script.text().collect::<Vec<_>>().join("");
        if !json_text.trim().is_empty() {
            match serde_json::from_str(&json_text) {
                Ok(json) => json_ld_data.push(json),
                Err(_) => {} // Ignore invalid JSON
            }
        }
    }
    
    json_ld_data
}

/// Extract common metadata across different formats
pub fn extract_common_metadata(document: &HtmlDocument, open_graph: &OpenGraph, twitter_card: &TwitterCard, basic: &BasicMetadata, icons: &IconInfo) -> CommonMetadata {
    let mut common = CommonMetadata::default();
    
    // Title: prioritize OG > Twitter > Basic
    common.title = open_graph.title.clone()
        .or_else(|| twitter_card.title.clone())
        .or_else(|| basic.title.clone());
    
    // Description: prioritize OG > Twitter > Basic
    common.description = open_graph.description.clone()
        .or_else(|| twitter_card.description.clone())
        .or_else(|| basic.description.clone());
    
    // URL: prioritize OG > Canonical
    common.url = open_graph.url.clone()
        .or_else(|| basic.canonical_url.clone());
    
    // Image: prioritize OG > Twitter
    common.image = open_graph.image.clone()
        .or_else(|| twitter_card.image.clone());
    
    // Site name: from OG
    common.site_name = open_graph.site_name.clone();
    
    // Favicon: from icons
    common.favicon = icons.favicon.clone();
    
    // Language: from language alternatives
    common.language = document.document.select(&Selector::parse("html[lang]").unwrap())
        .next()
        .and_then(|el| el.value().attr("lang"))
        .map(String::from);
    
    common
}

/// Extract all page metadata from HTML content
pub fn extract_page_metadata(html: &str) -> Result<PageMetadata, String> {
    // Parse HTML document
    let document = HtmlDocument::parse(html)
        .map_err(|e| format!("Failed to parse HTML: {}", e))?;
    
    // Extract all metadata types
    let open_graph = extract_open_graph(&document);
    let twitter_card = extract_twitter_card(&document);
    let basic = extract_basic_metadata(&document);
    let language_alternatives = extract_language_alternatives(&document);
    let icons = extract_icon_info(&document);
    let json_ld = extract_json_ld(&document);
    
    // Create common metadata from all sources
    let common = extract_common_metadata(&document, &open_graph, &twitter_card, &basic, &icons);
    
    Ok(PageMetadata {
        open_graph,
        twitter_card,
        basic,
        language_alternatives,
        icons,
        json_ld,
        common,
    })
}
