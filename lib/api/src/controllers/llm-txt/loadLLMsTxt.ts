import { Database } from '@chatrank/db'

const upperSentence = (str: string) => {
  const upperFirst = str.charAt(0).toUpperCase() + str.slice(1)
  const deskewered = upperFirst.replace(/[-_]+/g, ' ')
  return deskewered
}

const sentenceUrl = (url: string) => {
  const parsed = new URL(url)
  const segments = parsed.pathname.split('/').filter(s => s !== '')
  const pathParts = segments.length < 2 ? segments : segments.slice(1)
  return pathParts.map(upperSentence).join(' • ')
}

const groupedPages = <T extends { responseUrl: string }>(snapshots: T[]) => {
  const groups: Record<string, T[]> = {}
  const root: T[] = []
  for (const snapshot of snapshots) {
    const url = new URL(snapshot.responseUrl)
    const segments = url.pathname.split('/').filter(s => s !== '')
    const prefix = segments.length < 2 ? 'root' : segments[0]
    if (prefix === 'root') {
      root.push(snapshot)
    } else {
      groups[prefix] = groups[prefix] ?? []
      groups[prefix].push(snapshot)
    }
  }

  const asArray = Object.entries(groups)
  return [
    { prefix: 'root', entries: root },
    ...asArray
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([prefix, entries]) => ({ prefix, entries }))
  ]
}

export const loadLLMsTxt = async ({ brandId, db }: { brandId: string, db: Database }) => {
  const [
    snapshots,
    brand,
    brandMeta,
  ] = await Promise.all([
    db.scraper.snapshots.getLatestForBrand(brandId),
    db.brands.loadById(brandId),
    db.brandMetadata.loadByBrandId(brandId),
  ])

  const file: string[] = []
  file.push(`# ${brand.name}`)
  if (brandMeta?.description) {
    file.push(brandMeta.description);
  }
  file.push('\n\n')
  file.push('## Pages')
  for (const { prefix, entries } of groupedPages(snapshots)) {
    if (prefix !== 'root') {
      file.push(`### ${upperSentence(prefix)}`)
    }
    for (const snapshot of entries) {
      const title = (snapshot.title ?? sentenceUrl(snapshot.responseUrl)).replace(/[\[\]]/g, '')
      file.push(`[${title}](${snapshot.responseUrl}) ${snapshot.summary}\n`)  
    }
  }
  
  return file.join('\n')
}
