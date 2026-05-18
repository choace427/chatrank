export type WebsiteMetadata = {
  title: string | null
  description: string | null
  icon: string | null
  url: string | null
}

export const getMetaFromUrl = async (inputUrl: string): Promise<WebsiteMetadata> => {
  let url = inputUrl
  let title = null
  let description = null
  let icon = null

  try {
    const response = await fetch(url.startsWith('http') ? url : `https://${url}`)
    const html = await response.text()
    // update url if redirected
    const redirectUrl = new URL(response.url)
    if (redirectUrl) {
      url = redirectUrl.href
    }
    
    // Try og:title first
    const ogTitleMatch = html.match(/(?:<meta[^>]+property="og:title"[^>]+content="([^"]+)"|<meta[^>]+content="([^"]+)"[^>]+property="og:title")/)
    if (ogTitleMatch) {
      title = ogTitleMatch[1] || ogTitleMatch[2]
    }

    // Try twitter:title
    if (!title) {
      const twitterTitleMatch = html.match(/(?:<meta[^>]+name="twitter:title"[^>]+content="([^"]+)"|<meta[^>]+content="([^"]+)"[^>]+name="twitter:title")/)
      if (twitterTitleMatch) {
        title = twitterTitleMatch[1] || twitterTitleMatch[2]
      }
    }

    // Try standard title tag
    if (!title) {
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/)
      if (titleMatch) {
        title = titleMatch[1].trim()
      }
    }

    // Try og:description
    const ogDescMatch = html.match(/(?:<meta[^>]+property="og:description"[^>]+content="([^"]+)"|<meta[^>]+content="([^"]+)"[^>]+property="og:description")/)
    if (ogDescMatch) {
      description = ogDescMatch[1] || ogDescMatch[2]
    }

    // Try twitter:description
    if (!description) {
      const twitterDescMatch = html.match(/(?:<meta[^>]+name="twitter:description"[^>]+content="([^"]+)"|<meta[^>]+content="([^"]+)"[^>]+name="twitter:description")/)
      if (twitterDescMatch) {
        description = twitterDescMatch[1] || twitterDescMatch[2]
      }
    }

    // Try meta description
    if (!description) {
      const metaDescMatch = html.match(/(?:<meta[^>]+name="description"[^>]+content="([^"]+)"|<meta[^>]+content="([^"]+)"[^>]+name="description")/)
      if (metaDescMatch) {
        description = metaDescMatch[1] || metaDescMatch[2]
      }
    }

    // Try apple-touch-icon first with more flexible pattern
    const appleIconRegex = /<link[^>]+(?:rel="(?:apple-touch-icon(?:-precomposed)?)"[^>]+href="([^"]+)"|href="([^"]+)"[^>]+rel="(?:apple-touch-icon(?:-precomposed)?)")/g
    const appleMatches = Array.from(html.matchAll(appleIconRegex))
    if (appleMatches.length > 0) {
      // Find icon with largest size
      const icons = appleMatches
        .map(match => {
          const href = match[1] || match[2]
          const sizeMatch = match[0].match(/sizes="(\d+)x\d+"/)
          return {
            size: sizeMatch ? parseInt(sizeMatch[1], 10) : 0,
            href
          }
        })
        .sort((a, b) => b.size - a.size)
      
      if (icons.length > 0) {
        icon = icons[0].href
      }
    }
    
    // Try og:image
    if (!icon) {
      const ogMatch = html.match(/(?:<meta[^>]+property="og:image"[^>]+content="([^"]+)"|<meta[^>]+content="([^"]+)"[^>]+property="og:image")/)
      if (ogMatch) {
        icon = ogMatch[1] || ogMatch[2]
      }
    }
    
    // Try twitter:image
    if (!icon) {
      const twitterMatch = html.match(/(?:<meta[^>]+name="twitter:image"[^>]+content="([^"]+)"|<meta[^>]+content="([^"]+)"[^>]+name="twitter:image")/)
      if (twitterMatch) {
        icon = twitterMatch[1] || twitterMatch[2]
      }
    }
    
    // Try favicon with more variations
    if (!icon) {
      const faviconRegex = /<link[^>]+(?:rel="(?:shortcut )?icon"[^>]+href="([^"]+)"|href="([^"]+)"[^>]+rel="(?:shortcut )?icon")/
      const faviconMatch = html.match(faviconRegex)
      if (faviconMatch) {
        icon = faviconMatch[1] || faviconMatch[2]
      }
    }

    if (icon) {
      // Handle relative URLs
      if (icon.startsWith('http')) {
        // pass
      } else if (icon.startsWith('//')) {
        icon = `https:${icon}`
      } else if (icon.startsWith('/')) {
        const baseUrl = new URL(url.startsWith('http') ? url : `https://${url}`)
        icon = `${baseUrl.origin}${icon}`
      } else {
        icon = `${url}/${icon}`
      }
    }
  } catch (e) {
    console.log(e)
  }

  return {
    title,
    description,
    icon,
    url
  }
}