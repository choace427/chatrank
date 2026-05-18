import { ClientOnly } from '@chatrank/ui-kit'
import { ReportJumbo } from './components/ReportJumbo/ReportJumbo'
import { RecommendedPrompts } from './components/RecommendedPrompts/RecommendedPrompts'
import { PromptRankResults } from './components/PromptRankResults/PromptRankResults'
import { BrandPerception } from './components/BrandPerception/BrandPerception'
import { Header } from './components/Header/Header'
import { BelowFoldCTA } from './components/BelowFoldCTA/BelowFoldCTA'
import { BrandKnowledgeDisclaimer } from './components/BrandKnowledgeDisclaimer/BrandKnowledgeDisclaimer'
import { ReportAgentContext } from './hooks/ReportAgentContext'
import { BrandScore } from './components/BrandScore/BrandScore'

export const PromptRanking = () => {
  return (
    <ClientOnly>
      <ReportAgentContext>
        <div className="min-h-dvh">
          <ReportJumbo />
          <BrandKnowledgeDisclaimer />
          <BrandScore />
          <RecommendedPrompts />
          <PromptRankResults />
          <BrandPerception />
          <BelowFoldCTA />
        </div>
        <Header />
      </ReportAgentContext>
    </ClientOnly>
  )
}