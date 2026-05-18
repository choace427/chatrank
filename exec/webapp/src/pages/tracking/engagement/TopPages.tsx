import { styled } from '@chatrank/styled'
import { Card, Input, Table } from '@chatrank/ui-kit'
import { useState, ChangeEvent, useMemo } from 'react'
import { NavArrowRight, ArrowDownRight, ArrowUpRight } from 'iconoir-react'
import { LazyMap } from '@chatrank/util'
import { SiGoogle, SiOpenai } from '@icons-pack/react-simple-icons'

const CardHeader = styled.div('flex flex-col items-start justify-between')
const HeaderTitle = styled.h2('text-sm font-semibold text-gray-800')
const Subtitle = styled.h3('text-xs text-gray-600')
const PagePath = styled.span('text-sm font-medium flex items-center')
const PathPart = styled.span('text-sm opacity-50')
const PathLastPart = styled.span('text-sm font-medium')

type TopPageData = {
  dimensionHeaders: { name: string }[]
  metricHeaders: { name: string }[]
  rows?: {
    dimensionValues: { value: string }[]
    metricValues: { value: string }[]
  }[]
  rowCount?: number
}

type TopPagesProps = {
  data?: {
    previous: TopPageData
    current: TopPageData
  }
}

type ComparisonMetric = { previous: number, current: number }
type SourceMetric = {
  totalUsers: ComparisonMetric
  activeUsers: ComparisonMetric
  newUsers: ComparisonMetric
}
type Row = {
  total: SourceMetric
  google: SourceMetric
  chatgpt: SourceMetric
}

const Value = styled.span<{ direction: 'up' | 'down' | 'flat' }>((props) => ({
  'flex items-baseline gap-1': true,
  'text-green-700': props.direction === 'up',
  'text-red-700': props.direction === 'down',
  'text-gray-700': props.direction === 'flat'
}), ['direction'])

const toDirection = (val: ComparisonMetric) => {
  const absDiffRatio = Math.abs((val.current - val.previous) / val.previous)
  if (absDiffRatio < 0.05) return 'flat'
  if (val.previous < val.current) return 'up'
  return 'down'
}

const ValueCell = ({ value }: { value: SourceMetric }) => {
  const totalDirection = toDirection(value.totalUsers)
  const newDirection = toDirection(value.newUsers)
  return (
    <Table.Cell>
      <div className="grid grid-cols-2 gap-2 text-center">
        <Value direction={totalDirection}>
          {totalDirection === 'up' ? <ArrowUpRight className="size-2" /> : totalDirection === 'down' ? <ArrowDownRight className="size-2" /> : <ArrowDownRight className="size-2 opacity-0" />}
          {value.totalUsers.previous}
        </Value>
        <Value direction={newDirection}>
          {newDirection === 'up' ? <ArrowUpRight className="size-2" /> : newDirection === 'down' ? <ArrowDownRight className="size-2" /> : <ArrowDownRight className="size-2 opacity-0" />}
          {value.newUsers.current}
        </Value>
      </div>
    </Table.Cell>
  )
}

export default function TopPages({ data }: TopPagesProps) {
  const [query, setQuery] = useState('')

  const tabular = useMemo(() => {
    const pages = new LazyMap<string, Row>(() => ({
      total: {
        totalUsers: { previous: 0, current: 0 },
        activeUsers: { previous: 0, current: 0 },
        newUsers: { previous: 0, current: 0 }
      },
      google: {
        totalUsers: { previous: 0, current: 0 },
        activeUsers: { previous: 0, current: 0 },
        newUsers: { previous: 0, current: 0 }
      },
      chatgpt: {
        totalUsers: { previous: 0, current: 0 },
        activeUsers: { previous: 0, current: 0 },
        newUsers: { previous: 0, current: 0 }
      }
    }))

    for (const key of ['current', 'previous'] as const) {
      for (const row of data?.[key].rows ?? []) {
        const [path, dataSource] = row.dimensionValues.map((v) => v.value)
        const totalUsers = parseInt(row.metricValues[0].value)
        const activeUsers = parseInt(row.metricValues[1].value)
        const newUsers = parseInt(row.metricValues[2].value)
        pages.update(path, (row) => {
          row.total.totalUsers[key] += totalUsers
          row.total.activeUsers[key] += activeUsers
          row.total.newUsers[key] += newUsers
          if (dataSource === 'google') {
            row.google.totalUsers[key] += totalUsers
            row.google.activeUsers[key] += activeUsers
            row.google.newUsers[key] += newUsers
          } else if (dataSource === 'chatgpt.com') {
            row.chatgpt.totalUsers[key] += totalUsers
            row.chatgpt.activeUsers[key] += activeUsers
            row.chatgpt.newUsers[key] += newUsers
          }
          return row
        })
      }
    }
    return [...pages.entries()].map(([path, row]) => ({
      path,
      ...row
    })).sort((a, b) => b.total.totalUsers.current - a.total.totalUsers.current)
  }, [data])

  const filteredPages = useMemo(() => {
    return tabular.filter(page => {
      if (!query.trim()) return true
      return page.path.toLowerCase().includes(query.toLowerCase())
    })
  }, [tabular, query])

  const formattedPages = useMemo(() => {
    return filteredPages.map((page) => {
      const parts = page.path.split('/').filter((part) => part.trim() !== '')
      return {
        ...page,
        parts
      }
    })
  }, [filteredPages])

  console.log(formattedPages)

  return (
    <Card padding="lg">
      <CardHeader>
        <HeaderTitle>Top Landing Pages this Week</HeaderTitle>
        <Subtitle>Number of users referred from ChatGPT by Page</Subtitle>
      </CardHeader>
      
      <div className="mt-4 flex flex-col gap-4">
      <Input
        value={query}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
        placeholder="Search snippets..."
        className="w-full"
      />

        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Path</Table.HeaderCell>
              <Table.HeaderCell className="!text-center">Total</Table.HeaderCell>
              <Table.HeaderCell className="!text-center">
                <div className="flex items-center justify-center gap-1">
                  <SiOpenai className="size-4" />
                  <span>ChatGPT</span>
                </div>
              </Table.HeaderCell>
              <Table.HeaderCell className="!text-center">
                <div className="flex items-center justify-center gap-1">
                  <SiGoogle className="size-4" />
                  <span>Google</span>
                </div>
              </Table.HeaderCell>
            </Table.Row>
            <Table.Row className="text-xs">
              <Table.HeaderCell></Table.HeaderCell>
              <Table.HeaderCell className="!text-center">
                <div className="grid grid-cols-2 gap-2">
                  <span>Total</span>
                  <span>New</span>
                </div>
              </Table.HeaderCell>
              <Table.HeaderCell className="!text-center">
                <div className="grid grid-cols-2 gap-2">
                  <span>Total</span>
                  <span>New</span>
                </div>
              </Table.HeaderCell>
              <Table.HeaderCell className="!text-center">
                <div className="grid grid-cols-2 gap-2">
                  <span>Total</span>
                  <span>New</span>
                </div>
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {formattedPages.map((page, i) => (
              <Table.Row key={i}>
                <Table.Cell className="font-medium">
                  <PagePath>
                    {page.parts.length === 0 && (
                      <span>Home</span>
                    )}
                    {page.parts.map((part, i) => {
                      if (i === page.parts.length - 1) {
                        return (
                          <PathLastPart key={i}>
                            {part}
                          </PathLastPart>
                        )
                      }
                      return (
                        <>
                          <PathPart key={i}>
                            {part}
                          </PathPart>
                          <NavArrowRight className="size-4 opacity-50" />
                        </>
                      )
                    })}
                  </PagePath>
                </Table.Cell>
                <ValueCell value={page.total} />
                <ValueCell value={page.chatgpt} />
                <ValueCell value={page.google} />
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </div>
    </Card>
  )
}
