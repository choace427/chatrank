import type { MetaFunction } from '@remix-run/cloudflare';

type MetaDetails = ReturnType<MetaFunction>

type MetaProps = {
  title: string
  description?: string
  ogTitle?: string
  ogImage?: string
  canonical?: string
  ogType?: string
  ogTags?: { name: string; content: string }[]
}

const jumboOgImageDefault = 'https://chatrank.ai/banner/be-seen-ai-splash.png'

const includeIf = <T>(condition: boolean, meta: T | T[]): T[] => {
  const metaArray = Array.isArray(meta) ? meta : [meta]
  return condition ? metaArray : []
}

const ifDefined = <K, T>(key: K, meta: (k: NonNullable<K>) => T | T[]): T[] => {
  if (key === undefined || key === null) return []
  const metaValue = meta(key)
  return Array.isArray(metaValue) ? metaValue : [metaValue] 
}

export const buildMeta = (props: MetaProps): MetaDetails => {
  const { title, ogTitle, ogImage, description, canonical, ogType, ogTags } = props
  return [
    { title },
    {
      name: "viewport",
      content: "width=device-width,initial-scale=1",
    },
    {
      name: "theme-color",
      content: "#f97316",
    },
    {
      name: "apple-mobile-web-app-status-bar-style",
      content: "#f97316",
    },
    {
      name: "apple-mobile-web-app-title",
      content: title,
    },
    {
      name: "msapplication-TileColor",
      content: "#f97316",
    },
    ...ifDefined(canonical, c => [
      {
        property: "og:url",
        content: c,
      },
      {
        tagName: "link",
        rel: "canonical",
        href: c,
      }
    ]),
    {
      property: "og:title",
      content: ogTitle ?? title,
    },
    {
      name: "description",
      content: description ?? "Tools to help you get your product ranked by AI",
    },
    {
      property: "og:image",
      content: ogImage ?? jumboOgImageDefault,
    },
    {
      property: "og:description",
      content: description ?? "Tools to help you get your product ranked by AI",
    },
    {
      property: "og:site_name",
      content: "ChatRank",
    },
    {
      property: "og:type",
      content: ogType ?? "website",
    },
    ...(ogTags ?? []),
    {
      name: "twitter:card",
      content: "summary_large_image",
    },
    {
      name: "twitter:image",
      content: ogImage ?? jumboOgImageDefault,
    },
    {
      name: "twitter:title",
      content: ogTitle ?? title,
    },
    {
      name: "twitter:description",
      content: description ?? "Tools to help you get your product ranked by AI",
    },
  ];
};
