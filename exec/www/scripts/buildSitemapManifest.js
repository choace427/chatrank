import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'node:url'
import { z } from 'zod'

const FileMeta = z.union([z.object({
  lastmod: z.string().regex(/^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})$/, 'Must be a valid W3C Datetime format (e.g. 2025-04-12T09:01:53+01:00)'),
  changefreq: z.enum(['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never']),
  priority: z.string().regex(/^0\.[0-9]|1\.0$/, 'Must be a decimal between 0.0 and 1.0')
}), z.object({
  ignore: z.any()
})])

const loadFileMeta = (filePath) => {
  const fileData = fs.readFileSync(filePath, 'utf-8')
  const sitemapLine = fileData.match(/\/\/\s+sitemap:\s+(.*)/)
  const sitemapLineLongComment = fileData.match(/\/\*\s+sitemap:\s+(.*)\s*\//)
  const match = sitemapLine?.[1] || sitemapLineLongComment?.[1]

  if (!match) {
    throw new Error(`No sitemap meta found in ${filePath}`)
  }

  const data = match.split(' ').map((s) => s.trim().split('='))
  return FileMeta.parse(Object.fromEntries(data))
}

const getDirname = () => {
  return path.dirname(fileURLToPath(import.meta.url))
}

const parseFilename = (routeFilePath, baseUrl) => {
  let url = routeFilePath

  url = url.replace(/.[jt]sx?$/, '')

  if (url.includes('$')) return false

  let inEscape = false
  const output = url.split('')
  for (let i = 0; i < url.length; i++) {
    output[i] = url[i]
    const char = url[i]
    if (char === '[') {
      inEscape = true
      continue
    }
    if (char === ']') {
      inEscape = false
      continue
    }
    if (char === '.' && !inEscape) {
      output[i] = '/'
    }
  }
  url = output.join('')

  url = url.replace(/[\[\]]/g, '')

  url = url.replace('_index', '')

  if ([
      'sitemap.xml',
      'robots.txt',
      'login/handler',
      'app',
      'orgs',
      'admin',
      'reports/prompt-ranking',
    ].includes(url)) return false

  if (url.startsWith('admin/') || url.startsWith('api/') || url.startsWith('app/')) {
    return false
  }

  const meta = loadFileMeta(path.join(getDirname(), '../app/routes', routeFilePath))

  if ('ignore' in meta) return false

  if (url.endsWith('/')) {
    url = url.slice(0, -1)
  }

  return {
    loc: `${baseUrl}/${url}`,
    lastmod: meta.lastmod,
    changefreq: meta.changefreq,
    priority: meta.priority,
  }
}

const getAllFiles = (dirPath, baseDir = dirPath, arrayOfFiles = []) => {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name)

    if (entry.isDirectory()) {
      getAllFiles(fullPath, baseDir, arrayOfFiles)
    } else {
      const relativePath = path.relative(baseDir, fullPath).split(path.sep).join('/')

      arrayOfFiles.push(relativePath)
    }
  }

  return arrayOfFiles
}

const getSitemap = (baseUrl) => {
  const paths = getAllFiles(path.join(getDirname(), '../app/routes'))
  const urls = paths.map((path) => parseFilename(path, baseUrl)).filter((output) => output !== false)
  return {
    urls,
  }
}

fs.writeFileSync(
  path.join(getDirname(), '../app/codegen/sitemap-manifest.json'),
  JSON.stringify(getSitemap('https://chatrank.ai'), null, 2)
)
