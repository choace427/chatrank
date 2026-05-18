import { useMemo } from 'react'
import { Card } from '@chatrank/ui-kit'
import { styled } from '@chatrank/styled'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import type { ReactNode } from 'react'

type GAData = {
  dimensionHeaders: { name: string }[]
  metricHeaders: { name: string }[]
  rows?: {
    dimensionValues: { value: string }[]
    metricValues: { value: string }[]
  }[]
  rowCount?: number
}

type GARow = {
  source: string
  medium?: string
  data: GAData
}

export const CardHeader = styled.div('flex flex-col items-start justify-between mb-3 px-3')
export const ChartContainer = styled.div('relative w-full h-[200px] pr-6 -ml-2')
export const HeaderTitle = styled.h2('text-sm font-semibold text-gray-800')
export const Subtitle = styled.h3('text-xs text-gray-600')

interface EngagementGraphProps {
  data?: GARow[]
}

function getDateOfNthWeek(year: number, week: number): Date {
  const firstDay = new Date(year, 0, 1)
  const dayOfWeek = firstDay.getDay()
  const dayOffset = (dayOfWeek <= 4) ? dayOfWeek - 1 : dayOfWeek - 8
  const firstMonday = new Date(firstDay)
  firstMonday.setDate(firstDay.getDate() - dayOffset)
  firstMonday.setDate(firstMonday.getDate() + (week - 1) * 7)
  return firstMonday
}

const formatDate = (data: { value: string }[]): string => {
  const year = Number(data[0].value)
  const week = Number(data[1].value)
  return getDateOfNthWeek(year, week).toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })
}

type ChartDataPoint = {
  date: string
  [key: string]: string | number
}

export function EngagementGraph({ data }: EngagementGraphProps): ReactNode {
  const chartData = useMemo<ChartDataPoint[]>(() => {
    if (!data) return []
    
    const byDate = new Map<string, Record<string, number>>()

    data.forEach((sourceData) => {
      if (!sourceData.data.rows) return

      sourceData.data.rows.forEach((row) => {
        const date = formatDate(row.dimensionValues)
        const sessions = Number(row.metricValues[0].value)
        
        if (!byDate.has(date)) {
          byDate.set(date, {})
        }
        const values = byDate.get(date)!
        values[sourceData.source] = sessions
      })
    })

    return Array.from(byDate.entries())
      .map(([date, values]) => ({
        date,
        ...values
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [data])

  const getColorForPage = (index: number): string => {
    const colors = [
      '#f97316', // orange-500
      '#06b6d4', // cyan-500
      '#8b5cf6', // violet-500
      '#ec4899', // pink-500
      '#84cc16', // lime-500
      '#f59e0b', // amber-500
      '#14b8a6', // teal-500
      '#6366f1', // indigo-500
    ]
    return colors[index % colors.length]
  }

  const sourceLines = useMemo(() => {
    if (!data) return []
    
    return data.map((sourceData, index) => ({
      key: sourceData.source.replace(/[^a-zA-Z0-9.]/g, '_'),
      name: (sourceData.medium ? `${sourceData.source} (${sourceData.medium})` : sourceData.source).replace('.com', ''),
      color: getColorForPage(index)
    }))
  }, [data])

  if (!data) return null

  return (
    <Card padding="lg" className="h-[400px] pb-20">
      <CardHeader>
        <HeaderTitle>Traffic by Source</HeaderTitle>
        <Subtitle>Number of users per week by traffic source</Subtitle>
      </CardHeader>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          {sourceLines.map(({ key, name, color }) => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              name={name}
              stroke={color}
              strokeWidth={2}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}
