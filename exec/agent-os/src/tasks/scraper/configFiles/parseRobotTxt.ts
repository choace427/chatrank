/**
 * RobotsTxtParser - A parser for robots.txt files following Google's interpretation of the REP
 * 
 * This parser implements the Robots Exclusion Protocol as described in RFC 9309 and Google's
 * interpretation of it. It provides methods to check if a URL is allowed to be crawled for a
 * specific user agent, and to extract sitemaps.
 */

interface RuleGroup {
  userAgents: string[];
  allow: string[];
  disallow: string[];
}

interface ParsedRobotsTxt {
  groups: RuleGroup[];
  sitemaps: string[];
}

export class RobotsTxtParser {
  private parsed: ParsedRobotsTxt;
  private rawContent: string;

  /**
   * Creates a new RobotsTxtParser instance
   * @param robotsTxtContent The content of the robots.txt file as a string
   */
  constructor(robotsTxtContent: string) {
    this.rawContent = robotsTxtContent;
    this.parsed = this.parse(robotsTxtContent);
  }

  /**
   * Parses the robots.txt content into a structured format
   * @param content The robots.txt content
   * @returns Parsed robots.txt data
   */
  private parse(content: string): ParsedRobotsTxt {
    const lines = content
      .split(/\r\n|\r|\n/) // Split by any line ending
      .map(line => line.trim())
      .filter(line => line && !line.startsWith('#')); // Remove empty lines and comments

    const result: ParsedRobotsTxt = {
      groups: [],
      sitemaps: []
    };

    let currentGroup: RuleGroup | null = null;

    for (const line of lines) {
      // Extract field and value
      const colonIndex = line.indexOf(':');
      if (colonIndex === -1) continue;

      const field = line.substring(0, colonIndex).trim().toLowerCase();
      // Get value and remove any comments
      let value = line.substring(colonIndex + 1).trim();
      const commentIndex = value.indexOf('#');
      if (commentIndex !== -1) {
        value = value.substring(0, commentIndex).trim();
      }
      
      if (!value) continue;

      switch (field) {
        case 'user-agent':
          // If we encounter a user-agent after already seeing rules, start a new group
          if (currentGroup && (currentGroup.allow.length > 0 || currentGroup.disallow.length > 0)) {
            result.groups.push(currentGroup);
            currentGroup = {
              userAgents: [value],
              allow: [],
              disallow: []
            };
          } else if (!currentGroup) {
            currentGroup = {
              userAgents: [value],
              allow: [],
              disallow: []
            };
          } else {
            // Add to existing group if no rules have been seen yet
            currentGroup.userAgents.push(value);
          }
          break;
        
        case 'allow':
          if (currentGroup && value.startsWith('/')) {
            currentGroup.allow.push(value);
          }
          break;
        
        case 'disallow':
          if (currentGroup) {
            if (value.startsWith('/')) {
              currentGroup.disallow.push(value);
            } else if (value === '') {
              // Empty disallow means allow all
              currentGroup.disallow.push('');
            }
          }
          break;
        
        case 'sitemap':
          // Sitemaps are not tied to any specific user agent
          if (this.isValidUrl(value)) {
            result.sitemaps.push(value);
          }
          break;
      }
    }

    // Add the last group if it exists
    if (currentGroup) {
      result.groups.push(currentGroup);
    }

    return result;
  }

  /**
   * Basic URL validation
   */
  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Checks if a path matches a pattern, supporting wildcards
   * @param path The path to check
   * @param pattern The pattern to match against
   * @returns Whether the path matches the pattern
   */
  private pathMatches(path: string, pattern: string): boolean {
    // Handle empty pattern
    if (!pattern) return false;
    
    // Handle root pattern
    if (pattern === '/') return true;
    
    // Handle end of URL marker ($)
    if (pattern.endsWith('$')) {
      const patternWithoutDollar = pattern.slice(0, -1);
      if (patternWithoutDollar === '/') {
        return path === '/';
      }
      
      // Convert pattern to regex, escaping special chars except * which becomes .*
      const regexPattern = patternWithoutDollar
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\\\*/g, '.*');
      
      const regex = new RegExp(`^${regexPattern}$`);
      return regex.test(path);
    }
    
    // Regular pattern matching
    // Convert pattern to regex, escaping special chars except * which becomes .*
    const regexPattern = pattern
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/\\\*/g, '.*');
    
    const regex = new RegExp(`^${regexPattern}`);
    return regex.test(path);
  }

  /**
   * Finds the most specific matching rule for a path
   * @param path The path to check
   * @param rules The rules to check against
   * @returns The most specific matching rule or null if none match
   */
  private findMostSpecificRule(path: string, allowRules: string[], disallowRules: string[]): { rule: string, isAllow: boolean } | null {
    let bestMatch: { rule: string, isAllow: boolean, length: number } | null = null;

    // Check all allow rules
    for (const rule of allowRules) {
      if (this.pathMatches(path, rule)) {
        if (!bestMatch || rule.length > bestMatch.length) {
          bestMatch = { rule, isAllow: true, length: rule.length };
        }
      }
    }

    // Check all disallow rules
    for (const rule of disallowRules) {
      if (this.pathMatches(path, rule)) {
        if (!bestMatch || rule.length > bestMatch.length) {
          bestMatch = { rule, isAllow: false, length: rule.length };
        } else if (rule.length === bestMatch.length) {
          // In case of a tie, allow takes precedence
          bestMatch = { rule, isAllow: true, length: rule.length };
        }
      }
    }

    return bestMatch ? { rule: bestMatch.rule, isAllow: bestMatch.isAllow } : null;
  }

  /**
   * Finds the most specific user agent group for a given user agent
   * @param userAgent The user agent to check
   * @returns The most specific matching group or the wildcard group if no specific match
   */
  private findMatchingGroup(userAgent: string): RuleGroup | null {
    const userAgentLower = userAgent.toLowerCase();
    let wildcardGroup: RuleGroup | null = null;
    let specificGroup: RuleGroup | null = null;
    let mostSpecificLength = 0;

    for (const group of this.parsed.groups) {
      for (const groupUserAgent of group.userAgents) {
        const groupUserAgentLower = groupUserAgent.toLowerCase();
        
        if (groupUserAgentLower === '*') {
          wildcardGroup = group;
        } else if (userAgentLower.includes(groupUserAgentLower)) {
          if (groupUserAgentLower.length > mostSpecificLength) {
            specificGroup = group;
            mostSpecificLength = groupUserAgentLower.length;
          }
        }
      }
    }

    return specificGroup || wildcardGroup;
  }

  /**
   * Checks if a URL is allowed to be crawled for a specific user agent
   * @param userAgent The user agent to check
   * @param url The URL to check
   * @returns Whether the URL is allowed to be crawled
   */
  public isAllowed(userAgent: string, url: string): boolean {
    try {
      const parsedUrl = new URL(url);
      const path = parsedUrl.pathname || '/';
      
      const matchingGroup = this.findMatchingGroup(userAgent);
      
      // If no matching group or empty disallow, everything is allowed
      if (!matchingGroup) return true;
      if (matchingGroup.disallow.length === 0) return true;
      if (matchingGroup.disallow.length === 1 && matchingGroup.disallow[0] === '') return true;
      
      const matchingRule = this.findMostSpecificRule(path, matchingGroup.allow, matchingGroup.disallow);
      
      // If no matching rule, it's allowed
      if (!matchingRule) return true;
      
      // Return whether the matching rule is an allow rule
      return matchingRule.isAllow;
    } catch {
      // If the URL is invalid, assume it's allowed
      return true;
    }
  }

  /**
   * Gets all sitemaps defined in the robots.txt
   * @returns Array of sitemap URLs
   */
  public getSitemaps(): string[] {
    return [...this.parsed.sitemaps];
  }

  /**
   * Gets the raw content of the robots.txt file
   * @returns The raw robots.txt content
   */
  public getRawContent(): string {
    return this.rawContent;
  }

  /**
   * Gets all rule groups defined in the robots.txt
   * @returns Array of rule groups
   */
  public getRuleGroups(): RuleGroup[] {
    return [...this.parsed.groups];
  }

  /**
   * Checks if a URL is allowed to be crawled for a specific user agent and returns detailed information
   * @param userAgent The user agent to check
   * @param url The URL to check
   * @returns Detailed information about the crawl permission
   */
  public getCrawlPermission(userAgent: string, url: string): {
    allowed: boolean;
    matchingGroup: RuleGroup | null;
    matchingRule: { rule: string, isAllow: boolean } | null;
  } {
    try {
      const parsedUrl = new URL(url);
      const path = parsedUrl.pathname || '/';
      
      const matchingGroup = this.findMatchingGroup(userAgent);
      
      // If no matching group or empty disallow, everything is allowed
      if (!matchingGroup) {
        return { allowed: true, matchingGroup: null, matchingRule: null };
      }
      
      if (matchingGroup.disallow.length === 0 || 
          (matchingGroup.disallow.length === 1 && matchingGroup.disallow[0] === '')) {
        return { 
          allowed: true, 
          matchingGroup, 
          matchingRule: matchingGroup.disallow.length ? { rule: '', isAllow: true } : null 
        };
      }
      
      const matchingRule = this.findMostSpecificRule(path, matchingGroup.allow, matchingGroup.disallow);
      
      // If no matching rule, it's allowed
      if (!matchingRule) {
        return { allowed: true, matchingGroup, matchingRule: null };
      }
      
      // Return detailed information
      return {
        allowed: matchingRule.isAllow,
        matchingGroup,
        matchingRule
      };
    } catch {
      // If the URL is invalid, assume it's allowed
      return { allowed: true, matchingGroup: null, matchingRule: null };
    }
  }
}
