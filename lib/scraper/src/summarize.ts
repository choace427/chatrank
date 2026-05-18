import { Dependencies } from "~/context/dependencies";
import { scraper } from '@chatrank/prompts'
import { Logger } from 'pino'

export const summarize = async (
  markdown: string,
  dependencies: Dependencies,
  logger: Logger
) => {
  const [summary, markdownContent] = await Promise.all([
    scraper.summarization.getMarkdownSummary(dependencies.gptGeneralLow, markdown),
    scraper.summarization.getMarkdownContentOnly(dependencies.gptGeneralLow, markdown),
  ])

  if (!summary) {
    logger.error(`Missing summary`)
    logger.flush()
    throw new Error('Missing summary')
  }

  if (!markdownContent) {
    logger.error(`Missing markdown`)
    logger.flush()
    throw new Error('Missing markdown')
  }

  const { results } = await dependencies.gptGeneralLow.getEmbeddings([
    summary,
    markdownContent,
  ])

  const [[, summaryEmbedding], [, contentEmbedding]] = results

  return { summary, summaryEmbedding, contentEmbedding }
}