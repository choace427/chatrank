import rehypeParse from 'rehype-parse'
import rehypeRemark from 'rehype-remark'
import remarkStringify from 'remark-stringify'
import remarkGfm from 'remark-gfm'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'
import { toString } from 'hast-util-to-string'

const MAX_SIZE = 1 * 1024 * 1024 // 1 MB

function removeTrackingParams(url: string): string {
  const trackingParams = /([?&])(utm_[^=&]*|utm|fbclid|gclid|yclid|dclid|msclkid|igshid|mc_eid|mc_cid)=[^&]*/g;
  
  // Remove tracking params
  let cleanUrl = url.replace(trackingParams, '$1').replace(/[?&]$/, '');

  // Ensure no lone '?' or '&' left at the end
  return cleanUrl.replace(/\?&/, '?');
}

const fetchUrlText = async (url: string): Promise<[string, string] | null> => {
  if (url.match(/(pdf|png|jpeg|jpg|webp|svg)$/)) {
    return null;
  }
  try {
    const response = await fetch(url, { 
      signal: AbortSignal.timeout(4_000),
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    // get final url in case of redirects
    let finalUrl = response.url;

    // strip out utm and other tacking parameters
    finalUrl = removeTrackingParams(finalUrl);
    
    if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) {
      return null;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      return null;
    }

    let receivedLength = 0;
    let allUint8Arrays: Uint8Array[] = [];
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      receivedLength += value.length;
      if (receivedLength > MAX_SIZE) {
        return null;
      }
      allUint8Arrays.push(value);
    }

    if (allUint8Arrays.length === 0) {
      return null;
    }

    const totalLength = allUint8Arrays.reduce((acc, arr) => acc + arr.length, 0);
    const combinedArray = new Uint8Array(totalLength);
    let offset = 0;
    for (const arr of allUint8Arrays) {
      combinedArray.set(arr, offset);
      offset += arr.length;
    }
    
    const text = new TextDecoder("utf-8").decode(combinedArray);
    return text.length > 0 ? [text, finalUrl] : null;
  } catch (e) {
    return null;
  }
}

// Simpler handler that just extracts text from unknown nodes
const unknownHandler = () => (tree: any) => {
  visit(tree, (node: any) => {
    if (node.type === 'element' && node.children) {
      const text = toString(node)
      if (text) {
        node.type = 'text'
        node.value = text
        delete node.children
        delete node.properties
        delete node.tagName
      }
    }
  })
}

const parseHtml = async (rawHtml: string, url: string): Promise<string | null> => {
  try {
    const file = await unified()
      .use(rehypeParse, { fragment: true })
      .use(unknownHandler)
      .use(rehypeRemark)
      .use(remarkGfm)
      .use(remarkStringify, { 
        bullet: '-',
        fences: true,
        listItemIndent: 'one'
      })
      .process(rawHtml)

    return file.toString()
  } catch (e) {
    console.log('Failed to parse html', url, e)
    return null
  }
}

type Response = {
  ok: true
  url: string
  markdown: string
} | { ok: false }

export const fetchAndParse = async (url: string): Promise<Response> => {
  const raw = await fetchUrlText(url)
  if (!raw) return { ok: false }
  const [rawHtml, finalUrl] = raw
  const parsed = await parseHtml(rawHtml, url)
  if (!parsed) return { ok: false }
  return { ok: true, url: finalUrl, markdown: parsed }
}