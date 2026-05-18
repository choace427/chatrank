import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Link, useParams } from 'react-router'
import { useMemo } from 'react'
import { styled } from '@chatrank/styled'
import { SiOpenai, SiGooglegemini } from '@icons-pack/react-simple-icons'
import { Hashtag, Search } from 'iconoir-react'

type ChartData = {
  dates: string[]
  cohorts: { key: string, values: (number | null)[] }[]
  dataDateRange: [string, string] | null
  entityNames?: Record<string, string>
}

const COLORS = {
  primary: '#f97316',
  secondary: '#d1d5db',
  grid: '#e5e7eb',
} as const

const formatPercentage = (value: number | string): string => {
  const num = parseFloat(value.toString())
  if (isNaN(num)) {
    return value.toString() + '%'
  }
  if (num < 7) {
    return num.toFixed(1).toString() + '%'
  }
  return Math.round(num).toString() + '%'
}

const cohortColors = [
  '#f97316',
  '#10B981',
  '#9333EA',
  '#3B82F6',
  '#EAB308',
  '#14B8A6',
  '#F59E0B',
  '#16A34A',
  '#4B5563',
  '#6D28D9',
  '#0E74F6',
  '#8B5CF6',
  '#F59E0B',
  '#14B8A6',
  '#EAB308',
  '#16A34A',
] as const

const allowedModels = ['chat-gpt-plus', 'google-answers'] as const
const modelNames = {
  'chat-gpt-plus': 'ChatGPT Plus',
  'google-answers': 'Google Answers',
} as const
const modelColors = {
  'chat-gpt-plus': '#A0522D',
  'google-answers': '#174EA6',
} as const

const modelIcons = {
  'chat-gpt-plus': SiOpenai,
  'google-answers': SiGooglegemini,
} as const

const allowedModelsSet = new Set<string>(allowedModels)

export const Card = styled.div<{ variant?: 'default' | 'flat' }>(props => ({
  'w-full': true,
  'bg-white shadow-md rounded-lg px-2 py-4 pb-8': props.variant === 'default',
}))
export const CardHeader = styled.div('flex flex-col items-start justify-between mb-3 px-3')
export const ChartContainer = styled.div('relative w-full h-[200px] pr-6 -ml-2')
export const HeaderTitle = styled.h2('text-sm font-semibold text-gray-800')
export const Subtitle = styled.h3('text-xs text-gray-600')
const NoDataDisclaimerContainer = styled.div('absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center flex-col items-center gap-2 text-sm text-gray-600 p-4 backdrop-blur-sm bg-white/20')
const NoDataDisclaimer = styled.div('font-medium text-md text-gray-600')
const NoDataSubtitle = styled.div('text-xs text-gray-600')

type EntityType = 'model' | 'topic' | 'prompt'
type DataType = 'percentage' | 'rank'

const formatOrdinal = (n: number) => {
  if (n > 3 && n < 21) return `${n}th`
  switch (n % 10) {
    case 1:
      return `${n}st`
    case 2:
      return `${n}nd`
    case 3:
      return `${n}rd`
    default:
      return `${n}th`
  }
};

type ChartProps = {
  data: ChartData
  dataType: DataType
  entityType: EntityType
}
type DataRow = { date: string, values: Record<string, number> }
export const Chart = ({ data, dataType, entityType }: ChartProps) => {

  const cohortNames = useMemo(() => {
    return data.cohorts.map(c => c.key)
  }, [data])

  const { chartData, hasData, hasRankingDays, chartYMax, chartYStep } = useMemo(() => {
    const lastCohortValues = new Map<string, number>()
    const output: DataRow[] = []
    const daysWithData = new Set<string>()
    let max = 0

    for (let i = 0; i < data.dates.length; i++) {
      const date = data.dates[i]
      const row: DataRow = { date, values: {} }

      for (const [lastCohort, lastValue] of lastCohortValues.entries()) {
        row.values[lastCohort] = lastValue
      }

      for (const cohort of data.cohorts) {
        if (entityType === 'model' && !allowedModelsSet.has(cohort.key)) continue
        const rawValue = cohort.values[i]
        if (rawValue !== null) {
          const value = rawValue * 100
          daysWithData.add(date)
          row.values[cohort.key] = value
          lastCohortValues.set(cohort.key, value)
          max = Math.max(max, value)
        }
      }

      output.push(row)
    }

    const maxY = max > 50 ? 100 : Math.max(20, 1.5 * max)
    const chartYMax = Math.ceil(maxY / 10) * 10
    const chartYStep = Math.round(chartYMax / 2)
    return {
      chartData: output.map(row => ({
        date: row.date,
        ...row.values,
      })),
      hasData: data.dataDateRange !== null && data.dataDateRange[0] !== data.dataDateRange[1],
      hasRankingDays: daysWithData.size > 1,
      chartYMax,
      chartYStep,
    }
  }, [data, entityType])

  const disclaimer = useMemo(() => {
    if (!hasData) {
      return 'no-data'
    }
    if (!hasRankingDays) {
      return 'no-ranking-days'
    }
    return null
  }, [hasData, hasRankingDays])

  return (
    <>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{
            top: 10,
            right: 0,
            left: 0,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} />
          <XAxis 
            hide
            dataKey="date" 
            tick={{ fill: '#6b7280', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            direction="reverse"
            reversed={dataType === 'rank'}
            domain={dataType === 'rank' ? [20, 1] : [1, chartYMax]} 
            ticks={dataType === 'rank' ? [1, 10, 20] : [0, chartYStep, chartYMax]}
            tick={{ fill: '#6b7280', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={value => dataType === 'rank' ? formatOrdinal(value) : formatPercentage(value)}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '4px',
              fontSize: '12px'
            }}
            formatter={value => dataType === 'rank' ? `${value} (avg rank)` : formatPercentage(value.toString())}
          />
          {cohortNames.map((cohort, i) => (
            <Line 
              key={cohort}
              type="monotone" 
              dataKey={cohort}
              name={entityType === 'model' ? modelNames[cohort as keyof typeof modelNames] : data.entityNames?.[cohort] ?? cohort}
              stroke={entityType === 'model' ? modelColors[cohort as keyof typeof modelColors] : cohortColors[i % cohortColors.length]}
              strokeWidth={2}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
      {disclaimer === 'no-data' && (
        <NoDataDisclaimerContainer>
          <NoDataDisclaimer>No historical data available</NoDataDisclaimer>
          <NoDataSubtitle>Check back next week</NoDataSubtitle>
        </NoDataDisclaimerContainer>
      )}
      {disclaimer === 'no-ranking-days' && (
        <NoDataDisclaimerContainer>
          <NoDataDisclaimer>Your brand does not Rank in this period</NoDataDisclaimer>
          <NoDataSubtitle>Look into other brands citations for inspiration on how to improve</NoDataSubtitle>
        </NoDataDisclaimerContainer>
      )}
    </>
  )
}

const LegendWrapper = styled.div('flex flew-row flex-wrap gap-3 items-center justify-center px-3 mt-4')
const LegendLabelLink = styled(Link)('flex flew-row gap-1 items-center text-xs text-gray-600 hover:opacity-80')
const LegendLabel = styled.div('flex flew-row gap-1 items-center text-xs text-gray-600')
const CohortName = styled.div('grow-1 shrink-1 max-w-[10em] overflow-hidden whitespace-nowrap text-ellipsis')

type LegendProps = {
 data: ChartData
 entityType: EntityType
}

export const Legend = (props: LegendProps) => {
  const { data, entityType } = props
  const { brandId } = useParams()
  const cohortNames = useMemo(() => data.cohorts.map(c => c.key), [data])
  return (
    <LegendWrapper>
      {cohortNames.map((cohort, i) => {
        const ModelIcon = entityType === 'model' ? modelIcons[cohort as keyof typeof modelIcons] : undefined
        const color = entityType === 'model' ? modelColors[cohort as keyof typeof modelColors] : cohortColors[i % cohortColors.length]
        const name = entityType === 'model' ? modelNames[cohort as keyof typeof modelNames] : data.entityNames?.[cohort] ?? cohort
        const inner = (
          <>
            {ModelIcon && <ModelIcon className='w-3 h-3' />}
            <CohortName>{name}</CohortName>
          </>
        )

        if (entityType === 'model') {
          return (
            <LegendLabel key={cohort} style={{ color: color }}>
              {inner}
            </LegendLabel>
          )
        }

        if (entityType === 'prompt') {
          return (
            <LegendLabelLink key={cohort} style={{ color: color }} to={`/b/${brandId}/prompts/${cohort}`}>
              <Search className='w-3 h-3' />
              {inner}
            </LegendLabelLink>
          )
        }

        return (
          <LegendLabelLink key={cohort} style={{ color: color }} to={`/b/${brandId}/topics/${encodeURIComponent(cohort)}`}>
            <Hashtag className='w-3 h-3' />
            {inner}
          </LegendLabelLink>
        )
      })}
    </LegendWrapper>
  )
}

type Props = {
  variant?: 'default' | 'flat'
  title: string
  subtitle: string
  dataType: 'percentage' | 'rank'
  entityType: 'model' | 'topic' | 'prompt'
  data: {
    data?: ChartData,
    isLoading: boolean
  }
}

export const BigTrendLines = ({ variant = 'default', title, subtitle, dataType, entityType, data }: Props) => {
  return (
    <Card variant={variant}>
      <CardHeader>
        <HeaderTitle>{title}</HeaderTitle>
        <Subtitle>{subtitle}</Subtitle>
      </CardHeader>
      <ChartContainer>
        {data.data && (
          <Chart data={data.data} dataType={dataType} entityType={entityType} />
        )}
      </ChartContainer>
      {data.data && (
        <Legend data={data.data} entityType={entityType} />
      )}
    </Card>
  )
}