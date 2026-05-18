import { Wrap, error } from '@chatrank/wrap'

export type NotHtmlError = {
  kind: 'NotHTML',
  url: string
  suspectedType: 'image' | 'malformed' | 'unknown'
}

export const notHtml = (url: string, suspectedType: NotHtmlError['suspectedType']) => error({
  kind: 'NotHTML',
  url,
  suspectedType
} as const)

export type ScraperError = NotHtmlError

export type ScraperWrapped<T> = Wrap<T, ScraperError>