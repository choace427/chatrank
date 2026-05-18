/**
 * Extracts the page title from HTML content using regex
 * @param html The HTML content to extract the title from
 * @returns The extracted title or null if no title is found
 */
export function extractTitle(html: string): string | null {
    // First try to match title tag
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (titleMatch && titleMatch[1]) {
        return titleMatch[1].trim();
    }

    // If no title tag, try to find the first h1
    const h1Match = html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
    if (h1Match && h1Match[1]) {
        return h1Match[1].trim();
    }

    // If neither is found, try to find og:title meta tag
    const ogTitleMatch = html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]+)"[^>]*>/i);
    if (ogTitleMatch && ogTitleMatch[1]) {
        return ogTitleMatch[1].trim();
    }

    return null;
}