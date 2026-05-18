use std::collections::HashMap;
use std::error::Error;

#[derive(Debug)]
pub struct RobotsTxt {
    user_agents: HashMap<String, UserAgentRules>,
}

#[derive(Debug)]
pub struct UserAgentRules {
    allow: Vec<String>,
    disallow: Vec<String>,
}

impl RobotsTxt {
    fn new() -> Self {
        RobotsTxt {
            user_agents: HashMap::new(),
        }
    }

    pub fn parse(content: &str) -> Self {
        let mut robots = RobotsTxt::new();
        let mut current_agent: Option<String> = None;
        
        for line in content.lines() {
            let line = line.trim();
            if line.is_empty() || line.starts_with('#') {
                continue;
            }

            if let Some((key, value)) = line.split_once(':') {
                let key = key.trim().to_lowercase();
                let value = value.trim().to_string();

                match key.as_str() {
                    "user-agent" => {
                        current_agent = Some(value.clone());
                        if !robots.user_agents.contains_key(&value) {
                            robots.user_agents.insert(value.clone(), UserAgentRules {
                                allow: Vec::new(),
                                disallow: Vec::new(),
                            });
                        }
                    },
                    "allow" => {
                        if let Some(agent) = &current_agent {
                            if let Some(rules) = robots.user_agents.get_mut(agent) {
                                rules.allow.push(value);
                            }
                        }
                    },
                    "disallow" => {
                        if let Some(agent) = &current_agent {
                            if let Some(rules) = robots.user_agents.get_mut(agent) {
                                rules.disallow.push(value);
                            }
                        }
                    },
                    _ => {}
                }
            }
        }
        robots
    }

    pub async fn fetch_and_parse(url: &str) -> Result<Self, Box<dyn Error>> {
        let client = reqwest::Client::new();
        let robots_url = if url.ends_with('/') {
            format!("{url}robots.txt")
        } else {
            format!("{url}/robots.txt")
        };

        let response = client.get(&robots_url).send().await?
            .error_for_status()?;
        let content = response.text().await?;
        Ok(Self::parse(&content))
    }
}
