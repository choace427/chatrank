import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { styled } from '@chatrank/styled'

const COLORS = {
  primary: '#f97316',
  secondary: '#d1d5db',
  grid: '#e5e7eb',
} as const

const makeIcon = <T extends React.ComponentType>(icon: T) => styled(icon)<{ active: boolean }>((props) => ({
  'w-4 h-4': true,
  'text-white': props.active,
  'text-blue-500': !props.active,
}), ['active'])
const LayoutContainer = styled.div('w-full h-full flex items-center justify-center')
const LayoutInner = styled.div('w-[80%] max-h-[80%]')
const ChartContainer = styled.div('w-full h-[300px]')
const CustomLegend = styled.div('flex flex-row gap-2 items-start mb-6')
const LegendItem = styled.div('flex items-center gap-2 text-sm text-gray-600')
const ChartTitle = styled.h3('text-xl font-semibold text-gray-800 mb-2')

const makeDate = (index: number, listLength: number) => {
  const fromToday = listLength - index
  const oneDay = 24 * 60 * 60 * 1000
  const today = Date.now()
  const target = today - fromToday * oneDay
  return new Date(target).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) 
}

type DataPoint = {
  date: string
  you: number
  peers: number
}
const resize = (item: DataPoint, i: number, arr: DataPoint[]) => ({
  date: makeDate(i, arr.length),
  you: item.you * 2,
  peers: item.peers * 2,
})

const mockData = [
  {"date":"Jan 24","you":4.2,"peers":4},{"date":"Feb 24","you":4.4,"peers":4.0},{"date":"Mar 24","you":3.5,"peers":3.9},
  {"date":"Apr 24","you":3.3,"peers":3.8},{"date":"May 24","you":3.3,"peers":3.9},{"date":"Jun 24","you":2.9,"peers":4.0},
  {"date":"Jul 24","you":2.6,"peers":4.2},{"date":"Aug 24","you":2.4,"peers":4.1},{"date":"Sep 24","you":2.1,"peers":4.1},
  {"date":"Oct 24","you":2.0,"peers":4.3},{"date":"Nov 24","you":1.6,"peers":4.3},{"date":"Dec 24","you":1.6,"peers":4.3},
  {"date":"Jan 25","you":1.4,"peers":4.3}
].map(resize)

export const TrendChart = () => {
  const data = mockData

  return (
    <LayoutContainer>
      <LayoutInner>
        <ChartTitle>Brand Visibility and Rank Tracking</ChartTitle>
        <ChartContainer>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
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
                hide
                reversed 
                // domain={[1, 10]} 
                // ticks={[1,2,3,4,5,6,7,8,9,10]} 
                tick={{ fill: '#6b7280', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '4px',
                  fontSize: '12px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="peers" 
                name="Competitor" 
                stroke={COLORS.secondary}
                strokeWidth={2}
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="you" 
                name="Your Brand" 
                stroke={COLORS.primary}
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
        <CustomLegend>
          <LegendItem>
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS.primary }} />
            <span className='text-orange-500 font-semibold'>Your Brand</span>
          </LegendItem>
          <LegendItem>
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS.secondary }} />
            <span className='text-gray-500'>Competitor</span>
          </LegendItem>
        </CustomLegend>
      </LayoutInner>
    </LayoutContainer>
  )
}
