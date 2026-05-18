import { styled } from '@chatrank/styled'
import { Table } from '@chatrank/ui-kit'
import { Topic } from '@/components/entities/Topic'
import { useTrpc } from '@/infra/trpc';
import { useBrandAndOrganization } from '@/services/session/useSession'
import { Competitiveness } from '~/pages/topics/details/BrandsData/Competitiveness';

const TableContainer = styled.div('w-full overflow-auto rounded-lg bg-white shadow-lg')
const EmptyContainer = styled.div('w-full flex flex-col items-center justify-center gap-1 p-8')

type TopicsListProps = {
  emptyState: () => React.ReactNode
}

const getColor = (score: number) => {
  if (score > 0.8) return 'text-green-600'
  if (score > 0.5) return 'text-blue-600'
  return 'text-gray-600'
}

export function TopicsList(props: TopicsListProps) {
  const { emptyState } = props
  const trpc = useTrpc()
  const { brand } = useBrandAndOrganization()
  const { data, error, isLoading } = trpc.topics.loadTopicTableData.useQuery({ brandId: brand.id })
  return (
    <TableContainer>
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>Topic</Table.HeaderCell>
            <Table.HeaderCell>Visibility Percentage</Table.HeaderCell>
            <Table.HeaderCell>Average Rank</Table.HeaderCell>
            <Table.HeaderCell>Competitive Score</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {isLoading && (
            <Table.Row>
              <Table.Cell>
                Loading topics...
              </Table.Cell>
            </Table.Row>
          )}
          {error && (
            <Table.Row>
              <Table.Cell>
                Error loading topics
              </Table.Cell>
            </Table.Row>
          )}
          {data?.length === 0 && (
            <Table.Row>
              <Table.Cell>
                <EmptyContainer>
                  {emptyState()}
                </EmptyContainer>
              </Table.Cell>
            </Table.Row>
          )}
          {data && data.length > 0 && data.map((topic) => (
            <Table.Row key={topic.name}>
              <Table.Cell className="font-medium">
                <Topic topic={topic.name} />
              </Table.Cell>
              <Table.Cell>
                <span className={getColor(topic.occurrencePercentage)}>
                  {topic.occurrencePercentage === 0 ? '-' : `${(topic.occurrencePercentage * 100).toFixed(1)}%`}
                </span>
              </Table.Cell>
              <Table.Cell>
                <span className={getColor(topic.averageRank)}>
                  {topic.averageRank === 0 ? '-' : `${(topic.averageRank + 1).toFixed(1)}`}
                </span>
              </Table.Cell>
              <Table.Cell>
                <Competitiveness competitiveScores={topic.competitiveScores} />
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </TableContainer>
  )
}