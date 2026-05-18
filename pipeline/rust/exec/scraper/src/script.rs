pub mod parsers;
pub mod validators;

use std::{collections::HashSet, error::Error};
use std::collections::HashMap;
use std::sync::Arc;
use std::time::Instant;
use parsers::robots_txt::RobotsTxt;
use parsers::sitemap_xml::Sitemap;
use parsers::html::HtmlDocument;
use validators::{run_all_validators, ValidatorConfig, ValidationResponse, ResponseMetrics, Validation, ValidationRule, ValidationSeverity};

#[derive(Debug)]
struct ValidationResults {
    url: String,
    validations: Vec<validators::Validation>,
    linked_urls: Vec<String>,
}

async fn collect_sitemap_urls(url: &str) -> Result<Vec<String>, Box<dyn Error>> {
    let mut urls = Vec::new();
    let sitemap_url = if url.ends_with('/') {
        format!("{url}sitemap.xml")
    } else {
        format!("{url}/sitemap.xml")
    };

    match Sitemap::fetch_and_parse(&sitemap_url).await {
        Ok(sitemap) => {
            if sitemap.is_index() {
                println!("Found sitemap index, fetching sub-sitemaps...");
                match sitemap.fetch_all().await {
                    Ok(sitemaps) => {
                        for sub_sitemap in sitemaps {
                            urls.extend(
                                sub_sitemap.urls.into_iter()
                                    .map(|u| u.location)
                            );
                        }
                    },
                    Err(e) => eprintln!("Error fetching sub-sitemaps: {}", e),
                }
            } else {
                urls.extend(
                    sitemap.urls.into_iter()
                        .map(|u| u.location)
                );
            }
        },
        Err(e) => {
            eprintln!("Error fetching sitemap: {}", e);
            urls.push(url.to_string());
        }
    }

    Ok(urls)
}

async fn process_site(url: &str) -> Result<Vec<ValidationResults>, Box<dyn Error>> {
    println!("Processing site: {}", url);
    let mut all_validations = Vec::new();
    let mut site_validations = Vec::new();

    // Fetch and parse robots.txt
    println!("\nFetching robots.txt...");
    match RobotsTxt::fetch_and_parse(url).await {
        Ok(_) => {
            println!("Found robots.txt");
        },
        Err(e) => {
            site_validations.push(Validation::new_with_severity(
                ValidationRule::RobotsTxtError(e.to_string()),
                ValidationSeverity::Warning,
                format!("Failed to fetch/parse robots.txt: {}", e),
                url.to_string(),
                String::new(),
            ));
        }
    }

    // Collect URLs from sitemap
    println!("\nFetching sitemap...");
    // Temporary limit for testing
    const PAGE_LIMIT: usize = 500;

    let mut urls_to_validate = match collect_sitemap_urls(url).await {
        Ok(urls) => urls,
        Err(e) => {
            site_validations.push(Validation::new_with_severity(
                ValidationRule::SitemapError(e.to_string()),
                ValidationSeverity::Error,
                format!("Failed to fetch/parse sitemap: {}", e),
                url.to_string(),
                String::new(),
            ));
            vec![url.to_string()] // Fallback to just validating the main URL
        }
    };

    // Apply page limit
    if urls_to_validate.len() > PAGE_LIMIT {
        println!("\nLimiting validation to first {} pages (from {})", PAGE_LIMIT, urls_to_validate.len());
        urls_to_validate.truncate(PAGE_LIMIT);
    }

    // Add site-level validations if any
    if !site_validations.is_empty() {
        all_validations.push(ValidationResults {
            url: url.to_string(),
            validations: site_validations,
            linked_urls: Vec::new(),
        });
    }

    println!("\nValidating {} URLs...", urls_to_validate.len());

    // Create validator config
    let config = Arc::new(ValidatorConfig {
        sitemap_urls: urls_to_validate.clone(),
        base_url: url.to_string(),
    });

    // Process URLs in parallel
    let mut tasks = Vec::new();
    for url in urls_to_validate {
        let config = Arc::clone(&config);
        tasks.push(tokio::spawn(async move {
            let start_time = Instant::now();
            let client = reqwest::Client::new();
            
            let mut validations = Vec::new();
            let mut linked_urls = Vec::new();
            
            match client.get(&url).send().await {
                Ok(response) => {
                    let duration = start_time.elapsed();
                    let metrics = ResponseMetrics::from_response(&response, duration);
                    
                    match response.text().await {
                        Ok(html) => {
                            match HtmlDocument::parse(&html) {
                                Ok(doc) => {
                                    let validation_response = ValidationResponse { doc, metrics };
                                    let results = run_all_validators(&validation_response, &url, config.clone());
                                    validations.extend(results.validations);
                                    linked_urls.extend(results.linked_urls);
                                },
                                Err(e) => {
                                    validations.push(Validation::new_with_severity(
                                        ValidationRule::ParseError(e.to_string()),
                                        ValidationSeverity::Critical,
                                        format!("Failed to parse HTML: {}", e),
                                        url.to_string(),
                                        String::new(),
                                    ));
                                }
                            }
                        },
                        Err(e) => {
                            validations.push(Validation::new_with_severity(
                                ValidationRule::FetchError(e.to_string()),
                                ValidationSeverity::Critical,
                                format!("Failed to get response body: {}", e),
                                url.to_string(),
                                String::new(),
                            ));
                        }
                    }
                },
                Err(e) => {
                    validations.push(Validation::new_with_severity(
                        ValidationRule::NetworkError(e.to_string()),
                        ValidationSeverity::Critical,
                        format!("Failed to fetch URL: {}", e),
                        url.to_string(),
                        String::new(),
                    ));
                }
            }

            // unique linked urls
            let mut linked_urls_set = HashSet::new();
            linked_urls_set.extend(linked_urls);
            linked_urls = linked_urls_set.into_iter().collect();
            
            // remove all from sitemap urls
            let config = config.clone();
            linked_urls.retain(|url| !config.sitemap_urls.contains(url));
            
            Some(ValidationResults {
                url,
                validations,
                linked_urls,
            })
        }));
    }

    // Collect results
    for task in tasks {
        if let Ok(Some(result)) = task.await {
            all_validations.push(result);
        }
    }

    Ok(all_validations)
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn Error>> {
    let args: Vec<String> = std::env::args().collect();
    if args.len() != 2 {
        eprintln!("Usage: {} <url>", args[0]);
        eprintln!("Example: {} https://example.com", args[0]);
        std::process::exit(1);
    }

    let url = &args[1];
    let validation_results = process_site(url).await?;

    if validation_results.is_empty() {
        println!("\n✅ No validation issues found!");
        return Ok(());
    }

    println!("\n🔍 Validation Results:");
    println!("Found issues on {} pages\n", validation_results.len());

    // Group validations by type for better reporting
    let mut validation_types = HashMap::new();
    for result in &validation_results {
        for validation in &result.validations {
            let entry = validation_types
                .entry(format!("{:?}", validation.rule))
                .or_insert(Vec::new());
            entry.push((result.url.clone(), validation.message.clone()));
        }
    }

    // Group by severity for better reporting
    let mut severity_groups = HashMap::new();
    for result in &validation_results {
        for validation in &result.validations {
            let entry = severity_groups
                .entry(format!("{:?}", validation.severity))
                .or_insert_with(HashMap::new);
            
            let rule_entry = entry
                .entry(format!("{:?}", validation.rule))
                .or_insert_with(Vec::new);
            
            rule_entry.push((result.url.clone(), validation.message.clone()));
        }
    }

    // Print summary by severity and rule type
    let severity_order = ["Critical", "Error", "Warning", "Info"];
    let severity_icons: HashMap<&str, &str> = [
        ("Critical", "🔴"),
        ("Error", "⛔"),
        ("Warning", "⚠️"),
        ("Info", "ℹ️"),
    ].into_iter().collect();

    for severity in severity_order.iter() {
        if let Some(rules) = severity_groups.get(*severity) {
            println!("\n{} {} Issues:", severity_icons[severity], severity);
            for (rule, instances) in rules {
                println!("  {} issues with {}", instances.len(), rule);
                for (url, message) in instances {
                    println!("   • {}: {}", url, message);
                }
                println!();
            }
        }
    }

    // Print linked URLs
    println!("\nLinked URLs:");
    for result in &validation_results {
        for linked_url in &result.linked_urls {
            println!("  {}", linked_url);
        }
    }

    Ok(())
}
