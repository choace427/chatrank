import { styled } from '@chatrank/styled'
import { Tooltip, Flex, Animation } from '@chatrank/ui-kit'
import { type Threshold, scoreToThreshold, rankToThreshold, ordinalToString } from '@/util/scoreToThreshold'
import { CompetitivenessProps, Competitiveness } from './Competitiveness'

type ScoreProps = {
  competitiveScores: CompetitivenessProps['competitiveScores']
  topicTopBrands: { selfBrandOccurences?: number, averageRank?: number } | undefined
}

const Secondary = styled.span('opacity-80 font-regular')
const ScoreLabel = styled.span('font-semibold')
const ThresholdPill = styled.div<{ threshold: Threshold }>(
  (props) => ({
    'font-regular text-sm text-gray-800 px-3 py-1 rounded-sm flex items-center gap-1': true,
    'bg-green-500 text-white': props.threshold === 'excellent',
    'bg-green-600 text-white': props.threshold === 'good',
    'bg-blue-500 text-white': props.threshold === 'ok',
    'bg-gray-500 text-white': props.threshold === 'poor',
  }),
  ['threshold']
)


export const ScorePills = ({ competitiveScores, topicTopBrands }: ScoreProps) => {
  return (
    <Flex direction="horizontal" gap="sm">
      <Tooltip content="Visibility is the percentage of simulations that included the brand's name in results">
        <ThresholdPill threshold={scoreToThreshold(topicTopBrands?.selfBrandOccurences ?? 0)}>
          <Secondary>Visibility </Secondary>
          {topicTopBrands && <ScoreLabel>{Math.floor((topicTopBrands.selfBrandOccurences ?? 0) * 100)}%</ScoreLabel>}
          {!topicTopBrands && <Animation.Loader playing className="size-5"/>}
        </ThresholdPill>
      </Tooltip>
      <Tooltip content="Average rank is the average position of the brand's name across simulation results">
        <ThresholdPill threshold={rankToThreshold(topicTopBrands?.averageRank ?? 100)}>
          <Secondary>Average Rank </Secondary>
          {topicTopBrands && <ScoreLabel>{topicTopBrands.averageRank ? ordinalToString(Math.floor(topicTopBrands.averageRank) + 1) : '-'}</ScoreLabel>}
          {!topicTopBrands && <Animation.Loader playing className="size-5"/>}
        </ThresholdPill>
      </Tooltip>
      <Competitiveness competitiveScores={competitiveScores} />
    </Flex>
  )
}