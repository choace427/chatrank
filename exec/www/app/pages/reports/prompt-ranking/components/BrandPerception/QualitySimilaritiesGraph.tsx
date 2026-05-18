import { useBrandName } from '../../hooks/userReportInputs';
import type { LoadingPromptRankingReport } from '~/pages/reports/prompt-ranking/hooks/ReportAgentContext'

function fitCosine(x: number, a = 20, k = 10) {
  const val = x
  if (x <= 0) return 0;
  if (x >= 1) return 100;
  return val * 100;
}

type Props = {
  qualitySimilarity: NonNullable<LoadingPromptRankingReport['qualitySimilarity']>
}

const formatDiff = (competitorName: string, diff: number) => {
  const name = competitorName.length > 20 ? `${competitorName.slice(0, 20)}...` : competitorName
  const diffVal = Math.round(diff * 100)
  if (diffVal === 0) return name
  return `${name} (${diff > 0 ? '+' : ''}${diffVal})`
}

type BarGraphProps = {
  value: number
  name: string
  textColorPrimary: string // 500
  bgColorPrimary: string // 500
  borderColorPrimary: string // 500
  bgColorSecondary: string // 50
  borderColorSecondary: string // 100
}
const BarGraph = ({
  value,
  name,
  textColorPrimary,
  bgColorPrimary,
  borderColorPrimary,
  bgColorSecondary,
  borderColorSecondary,
}: BarGraphProps) => {
  return (
    <div className="mb-3 mt-1">
      <h4 className="text-sm">
        <span className="opacity-80">{name}</span>
        <span>
          <span className={`${textColorPrimary} font-bold ml-2`}>{Math.floor(value)}</span>
          <span className="uppercase text-[0.5em] font-bold opacity-40 ml-1">ECS</span>
          <span className="opacity-40 text-[0.7em]">{`¹˒²`}</span>
        </span>
      </h4>
      <div className="relative h-4">
        <div className={`h-4 ${bgColorSecondary} border border-2 ${borderColorSecondary} rounded-full absolute inset-0 w-full`} /> 
        <div className={`h-4 ${bgColorPrimary} border border-2 ${borderColorPrimary} rounded-full absolute inset-0`} style={{ width: `${value}%` }} />
        <div className={`mt-1 h-2 w-2 bg-white/30 rounded-full absolute inset-0`} style={{ left: `calc(${value}% - 0.75rem)` }} />
      </div>
    </div>
  )
}

export const QualitySimilaritiesGraph = (props: Props) => {
  const { qualitySimilarity } = props
  const brandName = useBrandName()
  return (
    <div className="lg:mt-12">
      {qualitySimilarity.affinities.map((affinity) => (
        <div key={affinity.quality} className="mb-10">
          <h4 className="font-semibold opacity-80">
            {affinity.quality}
          </h4>
          <BarGraph
            value={fitCosine(affinity.affinity)}
            name={brandName ?? ''}
            textColorPrimary="text-orange-500"
            bgColorPrimary="bg-orange-500"
            borderColorPrimary="border-orange-500"
            bgColorSecondary="bg-orange-50"
            borderColorSecondary="border-orange-100"
          />
          {affinity.comparisons.map((comparison) => {
            return (
              <BarGraph
                key={comparison.competitor}
                value={fitCosine(comparison.affinity)}
                name={comparison.competitor}
                textColorPrimary="text-cyan-700"
                bgColorPrimary="bg-cyan-700"
                borderColorPrimary="border-cyan-700"
                bgColorSecondary="bg-cyan-100"
                borderColorSecondary="border-cyan-200"
              />
            )
          })}
        </div>
      ))}
    </div>
  )
}