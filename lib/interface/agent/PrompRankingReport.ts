import type { PromptRankingReportDataResolved, PromptRankingReportParams } from '@chatrank/prompts'

export type PromptRankingReportAPI = {
  ClientToServer: {
    GenerateReport: {
      params: PromptRankingReportParams
    }
  },
  ServerToClient: {
    ReportDataLoaded: {
      updates: Partial<PromptRankingReportDataResolved>
    },
    Heartbeat: {},
    ReportComplete: {},
    ReportRateLimited: {},
  },
}
