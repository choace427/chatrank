import rehypeParse from 'rehype-parse'
import rehypeRemark from 'rehype-remark'
import remarkStringify from 'remark-stringify'
import remarkGfm from 'remark-gfm'
import remarkRemoveComments from 'remark-remove-comments'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'
import { toString } from 'hast-util-to-string'
import { errors } from '@chatrank/interface'
import { ok } from '@chatrank/wrap'

const MAX_SIZE = 1 * 1024 * 1024 // 1 MB

function removeTrackingParams(url: string): string {
  const trackingParams = /([?&])(utm_[^=&]*|utm|fbclid|gclid|yclid|dclid|msclkid|igshid|mc_eid|mc_cid)=[^&]*/g;
  
  // Remove tracking params
  let cleanUrl = url.replace(trackingParams, '$1').replace(/[?&]$/, '');

  // Ensure no lone '?' or '&' left at the end
  return cleanUrl.replace(/\?&/, '?');
}

type Options = {
  url: string
  userAgent?: string
  timeout?: number
  headers?: Record<string, string>
}

type ResponseType = errors.Scraper.ScraperWrapped<{
  text: string
  url: string
  response: Response
}>
export const fetchUrlText = async (options: Options): Promise<ResponseType> => {
  if (options.url.match(/(png|jpeg|jpg|webp|svg)$/)) {
    console.error('Scraper Error: URL points to an image file', {
      url: options.url,
      type: 'image',
      timestamp: new Date().toISOString()
    })
    return errors.Scraper.notHtml(options.url, 'image')
  }
  if (options.url.match(/(pdf|mp4|mp3|mp)$/)) {
    console.error('Scraper Error: URL points to a non-HTML document', {
      url: options.url,
      type: 'unknown',
      fileExtension: options.url.split('.').pop(),
      timestamp: new Date().toISOString()
    })
    return errors.Scraper.notHtml(options.url, 'unknown')
  }
  try {
    const response = await fetch(options.url, { 
      signal: AbortSignal.timeout(options.timeout || 30_000),
      headers: {
        'User-Agent': options.userAgent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        ...options.headers
      }
    });

    // get final url in case of redirects
    let finalUrl = response.url;

    // strip out utm and other tacking parameters
    finalUrl = removeTrackingParams(finalUrl);
    
    if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) {
      console.error('Scraper Error: Invalid response or non-HTML content type', {
        url: options.url,
        status: response.status,
        statusText: response.statusText,
        contentType: response.headers.get('content-type'),
        finalUrl,
        timestamp: new Date().toISOString()
      })
      return errors.Scraper.notHtml(options.url, 'unknown')
    }

    const reader = response.body?.getReader();
    if (!reader) {
      console.error('Scraper Error: Could not get response body reader', {
        url: options.url,
        finalUrl,
        hasBody: !!response.body,
        timestamp: new Date().toISOString()
      })
      return errors.Scraper.notHtml(options.url, 'unknown')
    }

    let receivedLength = 0;
    let allUint8Arrays: Uint8Array[] = [];
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      receivedLength += value.length;
      if (receivedLength > MAX_SIZE) {
        console.error('Scraper Error: Response body exceeds maximum size limit', {
          url: options.url,
          finalUrl,
          receivedLength,
          maxSize: MAX_SIZE,
          timestamp: new Date().toISOString()
        })
        return errors.Scraper.notHtml(options.url, 'unknown')
      }
      allUint8Arrays.push(value);
    }

    if (allUint8Arrays.length === 0) {
      console.error('Scraper Error: Empty response body', {
        url: options.url,
        finalUrl,
        timestamp: new Date().toISOString()
      })
      return errors.Scraper.notHtml(options.url, 'unknown')
    }

    const totalLength = allUint8Arrays.reduce((acc, arr) => acc + arr.length, 0);
    const combinedArray = new Uint8Array(totalLength);
    let offset = 0;
    for (const arr of allUint8Arrays) {
      combinedArray.set(arr, offset);
      offset += arr.length;
    }
    
    const text = new TextDecoder("utf-8").decode(combinedArray);
    if (text.length === 0) {
      console.error('Scraper Error: Empty response body', {
        url: options.url,
        finalUrl,
        timestamp: new Date().toISOString()
      })
      return errors.Scraper.notHtml(options.url, 'unknown')
    }
    return ok({ text, url: finalUrl, response })
  } catch (e) {
    console.error('Scraper Error: Failed to fetch URL', {
      url: options.url,
      error: e,
      timestamp: new Date().toISOString()
    })
    return errors.Scraper.notHtml(options.url, 'unknown')
  }
}

export const parseHtmlToMarkdown = async (rawHtml: string): Promise<string> => {
  const file = await unified()
    .use(rehypeParse, { fragment: true })
    .use(rehypeRemark)
    .use(remarkGfm)
    .use(remarkRemoveComments)
    .use(remarkStringify, { 
      bullet: '-',
      fences: true,
      listItemIndent: 'one'
    })
    .process(rawHtml)

  return file.toString()
}
