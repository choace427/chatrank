import { BarChart, Bar, ResponsiveContainer, Tooltip } from 'recharts'
import { useMemo } from 'react'
import { styled } from '@chatrank/styled'
import { controllers } from '@chatrank/api'


const ChartContainer = styled.div('relative w-full h-[50px] pr-6 -ml-2')
const NoDataDisclaimerContainer = styled.div('absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center flex-col items-center gap-2 text-sm text-gray-600 p-4 backdrop-blur-sm bg-white/20')
const NoDataDisclaimer = styled.div('font-medium text-md text-gray-600')
const NoDataSubtitle = styled.div('text-xs text-gray-600')

const bucketCount = 20
const bucketWidth = 100 / bucketCount

type ChartProps = {
  topicTopBrands: controllers.prompts.PromptSetTopBrandsData
}

const Chart = ({ topicTopBrands }: ChartProps) => {
  const graphingParsed = useMemo(() => {
    const buckets = [...(new Array(bucketCount)).fill(0)].map((_, index) => ({
      bucket: `${index * bucketWidth}% - ${index * bucketWidth + bucketWidth}%`,
      count: 0
    }))
    for (const brand of topicTopBrands.brands) {
      const bucketVal = Math.floor((brand.occurrencePercentage * 100) / bucketWidth)
      buckets[bucketVal].count += 1
    }
    return {
      buckets: buckets.map(l => ({ ...l, count: Math.max(0, Math.log(l.count + 1)) })),
      hasData: true
    }
  }, [topicTopBrands])


  return (
    <>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={graphingParsed.buckets}>
          <Bar dataKey="count" fill="#8884d8" name="Brands" />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const data = payload[0].payload;
                return (
                  <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-2 text-xs">
                    <div className="font-medium">{data.bucket}</div>
                    <div className="text-gray-600">
                      {Math.round(Math.exp(data.count)) - 1} brands
                    </div>
                  </div>
                );
              }
              return null;
            }}
          />
        </BarChart>
      </ResponsiveContainer>
      {!graphingParsed.hasData && (
        <NoDataDisclaimerContainer>
          <NoDataDisclaimer>No historical data available</NoDataDisclaimer>
          <NoDataSubtitle>Check back tomorrow</NoDataSubtitle>
        </NoDataDisclaimerContainer>
      )}
    </>
  )
}


type Props = {
  topicTopBrands: controllers.prompts.PromptSetTopBrandsData
}

export const TopicDensityGraph = ({ topicTopBrands }: Props) => {
  return (
    <ChartContainer>
      <Chart topicTopBrands={topicTopBrands}  />
    </ChartContainer>
  )
}