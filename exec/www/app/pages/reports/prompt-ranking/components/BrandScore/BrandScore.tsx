import { EarthIcon, EclipseIcon, ScanHeartIcon } from 'lucide-react'

import { styled } from '@chatrank/styled'
import { TightContainer } from '@chatrank/ui-kit'
import { useReportData } from '~/pages/reports/prompt-ranking/hooks/ReportAgentContext'
import { useBrandName } from '~/pages/reports/prompt-ranking/hooks/userReportInputs'

type Threshold = 'excellent' | 'good' | 'ok' | 'poor' | 'loading'

const Container = styled.div('flex flex-row gap-3 items-center')
const JumboCompositeScore = styled.div<{ threshold: Threshold }>((props) => ({
  'text-5xl font-bold rounded-lg w-[2em] h-[2em] flex items-center justify-center grow-0 shrink-0': true,
  'bg-green-500 text-white': props.threshold === 'excellent',
  'bg-green-400 text-white': props.threshold === 'good',
  'bg-yellow-500 text-white': props.threshold === 'ok',
  'bg-orange-500 text-white': props.threshold === 'poor',
  'bg-gray-300': props.threshold === 'loading',
}), ['threshold'])
const ScoreBody = styled.div('')
const ScoreTitle = styled.div('text-2xl font-semibold')
const ScoreTitleEmoji = styled.span('ml-2')
const ScoreDescription = styled.div('text-sm')
const ScoreDescriptionBolded = styled.span('font-semibold')
const ScoreDescriptionRegular = styled.span('opacity-80')
const ScoreDetails = styled.div('text-xs flex flex-row items-center gap-2 py-1 bg-gray-300 rounded-md px-2  text-gray-800')
const GlobalReachIcon = styled(EarthIcon)('w-4 h-4')
const NicheFocusIcon = styled(EclipseIcon)('w-4 h-4')
const CustomerAlignmentIcon = styled(ScanHeartIcon)('w-4 h-4')
const ScoreDetailTitle = styled.div('')
const ScoreDetailValue = styled.div('font-bold')
const ScoreDetailsContainer = styled.div('flex flex-row gap-2 mt-2')

const componentIcon = (name: string) => {
  switch (name) {
    case 'Global Reach': return <GlobalReachIcon />
    case 'Niche Focus': return <NicheFocusIcon />
    case 'Customer Alignment': return <CustomerAlignmentIcon />
    default: return <></>
  }
}

const emojiForThreshold = (threshold: Threshold): string => {
  switch (threshold) {
    case 'excellent': return '😍'
    case 'good': return '😇'
    case 'ok': return '🙂'
    case 'poor': return '🙁'
    case 'loading': return '💭'
    default: return '🤔'
  }
}

export const BrandScore = () => {
  const brandName = useBrandName()
  const data = useReportData('topLevelScores')
  const isLoading = !data
  const threshold = isLoading ? 'loading' : data.topLevelScores.scoreThreshold
  const compositeScore = isLoading ? 0 : data.topLevelScores.score
  const visiblePct = isLoading ? 0 : data.topLevelScores.visibility
  const avgPosition = isLoading ? 0 : data.topLevelScores.avgPosition
  const scores = isLoading ? [] : data.topLevelScores.componentScores
  return (
    <TightContainer>
      <Container>
        <JumboCompositeScore threshold={threshold}>
          {isLoading ? '' : Math.round(compositeScore * 100)}
        </JumboCompositeScore>
        <ScoreBody>
          <ScoreTitle>
            {threshold[0].toLocaleUpperCase() + threshold.slice(1)}
            <ScoreTitleEmoji>
              {emojiForThreshold(threshold)}
            </ScoreTitleEmoji>
          </ScoreTitle>
          <ScoreDescription>
            <ScoreDescriptionBolded>{brandName}</ScoreDescriptionBolded>
            <ScoreDescriptionRegular> appears in </ScoreDescriptionRegular>
            <ScoreDescriptionBolded>{Math.round(visiblePct * 100)}%</ScoreDescriptionBolded>
            <ScoreDescriptionRegular> of responses to evaluated prompts with an average ranked position of </ScoreDescriptionRegular>
            <ScoreDescriptionBolded>{avgPosition.toFixed(1)}</ScoreDescriptionBolded>
            <ScoreDescriptionRegular> when it appears results.</ScoreDescriptionRegular>
          </ScoreDescription>
          <ScoreDetailsContainer>
            {scores.map((score) => (
              <ScoreDetails>
                {componentIcon(score.name)}
                <ScoreDetailTitle>{score.name}</ScoreDetailTitle>
                <ScoreDetailValue>{isLoading ? '-' : Math.round(score.score * 100)}</ScoreDetailValue>
              </ScoreDetails>
            ))}
          </ScoreDetailsContainer>
        </ScoreBody>
      </Container>
    </TightContainer>
  )
}