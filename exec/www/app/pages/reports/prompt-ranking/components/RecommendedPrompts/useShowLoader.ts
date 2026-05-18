import { useState } from 'react'
import { usePrompt, useSkipTyper } from '~/pages/reports/prompt-ranking/hooks/userReportInputs'
import { useReportData } from '../../hooks/ReportAgentContext';

export const useShowLoader = (): [boolean, (didFinishTyper: boolean) => void] => {
  const prompt = usePrompt()
  const shouldSkipTyper = useSkipTyper()
  const skipTyper =  shouldSkipTyper || !!prompt
  const [didFinishTyper, setDidFinishTyper] = useState(false)
  const promptRankings = !!useReportData('promptRankings')
  const promptRelevanceScores = !!useReportData('promptRelevanceScores')
  const recommendedPrompts = !!useReportData('recommendedPrompts')

  const showTyper = (!skipTyper && !didFinishTyper)

  const dataLoading = [promptRankings, promptRelevanceScores, recommendedPrompts].some(item => !item)
  const showLoader = dataLoading || showTyper
  return [showLoader, setDidFinishTyper]
}