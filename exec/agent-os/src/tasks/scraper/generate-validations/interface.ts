import { Dependencies } from "~/context/dependencies"
import { Logger } from 'pino'
import { FetchPageResult } from '@chatrank/scraper'
import { SelectBrand } from "@chatrank/db"

type ValidationLevel = 1 | 2 | 3 | 4 // 1 = info, 2 = warning, 3 = error, 4 = critical
type ValidationCategory = 'content' | 'structure' | 'metadata' | 'accessibility'

export type ValidationRule = {
  level: ValidationLevel
  category: ValidationCategory
  rule: string
  metadata?: Record<string, any>
}

export type LoadValidatorParams = {
  dependencies: Dependencies
  url: string
  isBotScrapable: boolean
  brand: SelectBrand
  logger: Logger
  jobTaskId: string
  snapshotId: string
  pageId: string
  fetchPageResult: FetchPageResult
  headers: Record<string, string>
}

export type LoadValidator = (params: LoadValidatorParams) => Promise<ValidationRule[]>

