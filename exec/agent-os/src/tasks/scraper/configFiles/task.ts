import * as cheerio from 'cheerio'
import { RobotsTxtParser } from './parseRobotTxt'

export const parseSitemap = async (url: string) => {
  const response = await fetch(url)
  const text = await response.text()
  let sitemaps: string[] = []
  let urls: string[] = []

  // try parsing standard
  try {
    const $ = cheerio.load(text)
    urls = [...urls, ...$('url > loc').toArray().map(loc => $(loc).text().trim())]
    sitemaps = [...sitemaps, ...$('sitemap > loc').toArray().map(sitemap => $(sitemap).text().trim())]
  } catch (e) {
    console.error(`Failed to parse sitemap ${url}:`, e)
  }

  // try parsing with CDATA
  try {
    const $ = cheerio.load(text, { xml: true })
    urls = [...urls, ...$('url > loc').toArray().map(loc => $(loc).text().replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1').trim())]
    sitemaps = [...sitemaps, ...$('sitemap > loc').toArray().map(sitemap => $(sitemap).text().replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1').trim())]
  } catch (e) {
    console.error(`Failed to parse sitemap ${url}:`, e)
  }

  urls = [...new Set(urls.map(url => url.trim()))]
  sitemaps = [...new Set(sitemaps.map(url => url.trim()))]

  return { urls, sitemaps }
}

export const parseRobotsTxt = async (url: string) => {
  const response = await fetch(`${url}/robots.txt`)
  const text = await response.text()
  const parser = new RobotsTxtParser(text)
  return parser
}

type ScrapablePage = {
  url: string
  scrapable: boolean
}

export const getScrapableList = async (
  url: string,
  userAgent: string
): Promise<ScrapablePage[]> => {

  const robotsTxt = await parseRobotsTxt(url)
  const sitemapUrls = robotsTxt.getSitemaps()
  if (!sitemapUrls.includes(`${url}/sitemap.xml`)) {
    sitemapUrls.push(`${url}/sitemap.xml`)
  }
  console.log(`Found ${sitemapUrls.length} sitemaps`, sitemapUrls)
  const output: ScrapablePage[] = []
  const seenPages = new Set()
  const seenSitemaps = new Set()
  while (sitemapUrls.length > 0) {
    const sitemapUrl = sitemapUrls.shift()?.trim()
    if (!sitemapUrl) {
      console.log(`Found empty sitemap url, skipping`)
      continue
    }
    try {
      if (seenSitemaps.has(sitemapUrl)) {
        console.log(`Found duplicate sitemap url ${sitemapUrl}, skipping`)
        continue
      }
      const { urls, sitemaps } = await parseSitemap(sitemapUrl)
      for (const url of urls) {
        if (seenPages.has(url)) {
          console.log(`Found duplicate page url ${url}, skipping`)
          continue
        }
        output.push({
          url,
          scrapable: robotsTxt.isAllowed(userAgent, url)
        })
        seenPages.add(url)
      }
      seenSitemaps.add(sitemapUrl)
      sitemapUrls.push(...sitemaps)
    } catch (e) {
      console.error(`Failed to parse sitemap ${sitemapUrl}:`, e)
    }
  }
  return output
}

export const hasLLMTxt = async (url: string) => {
  const [llms, llmsFull] = await Promise.all([
    fetch(`${url}/llms.txt`).then(r => r.text()),
    fetch(`${url}/llms-full.txt`).then(r => r.text())
  ])
  return {
    full: llmsFull !== '',
    llms: llms !== '',
  }
}