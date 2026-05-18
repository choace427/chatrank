use axum::{
    routing::get,
    Router,
};
use std::net::SocketAddr;
use std::env;
use dotenvy::dotenv;
pub mod routes;
pub mod controllers;
pub mod parsers;
pub mod validators;


#[tokio::main]
async fn main() {
    // Load environment variables from .env file
    dotenv().ok();
    
    // Get port from environment variable or use default
    let port = env::var("PORT")
        .ok()
        .and_then(|p| p.parse::<u16>().ok())
        .unwrap_or(3000);
    
    // Build our application with routes
    let app = Router::new()
        .route("/", get(root))
        .route("/v1/scrape/markdown/raw", get(routes::scrape::markdown::raw::scrape_markdown_raw_get))
        .route("/v1/scrape/markdown/manifest", get(routes::scrape::markdown::manifest::scrape_markdown_manifest_get))
        .route("/v1/scrape/meta/links", get(routes::scrape::meta::links::scrape_meta_links_get))
        .route("/v1/scrape/meta/page", get(routes::scrape::meta::page_meta::scrape_page_meta_get))
        .route("/v1/scrape/images/favicon", get(routes::scrape::images::favicon::scrape_favicon_get))
        .route("/v1/scrape/images/icon", get(routes::scrape::images::icon::scrape_icon_get))
        .route("/v1/scrape/images/card", get(routes::scrape::images::card::scrape_card_get))
        .route("/v1/validate/single-page-html", get(routes::validate::single_page_html::validate_single_page_get));

    // Run the server
    let addr = SocketAddr::from(([127, 0, 0, 1], port));
    println!("Server listening on http://127.0.0.1:{}", port);
    
    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}

// Basic root handler
async fn root() -> &'static str {
    "Welcome to the Axum web server!"
}

