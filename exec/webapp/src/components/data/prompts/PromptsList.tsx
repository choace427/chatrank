import { styled } from '@chatrank/styled'
import { Table } from '@chatrank/ui-kit'
import { Topic } from '@/components/entities/Topic'
import { Prompt } from '@/components/entities/Prompt'
import { useTrpc, trpcApi } from '@/infra/trpc';
import { useBrandAndOrganization } from '@/services/session/useSession'

const TableContainer = styled.div('w-full overflow-auto rounded-lg bg-white shadow-lg')
const EmptyContainer = styled.div('w-full flex flex-col items-center justify-center gap-1 p-8')

const TemporaryFormatVolumeScore = (props: { score: number }) => {
  const { score } = props
  if (score > 0.75) {
    return <span className="text-xs text-white bg-green-600 px-2 py-1 rounded-md">Top</span>
  }
  if (score > 0.5) {
    return <span className="text-xs text-white bg-green-600 px-2 py-1 rounded-md">High</span>
  }
  if (score > 0.2) {
    return <span className="text-xs text-white bg-blue-600 px-2 py-1 rounded-md">Medium</span>
  }
  return <span className="text-xs text-white bg-gray-600 px-2 py-1 rounded-md">Low</span>
}

type PromptTableData = Awaited<ReturnType<typeof trpcApi.prompts.loadPromptTableData.query>>[number]

type PromptsListProps = {
  topic?: string | undefined
  emptyState?: () => React.ReactNode
  actions?: (prompt: PromptTableData) => React.ReactNode
}

export function PromptsList(props: PromptsListProps) {
  const { emptyState, actions, topic } = props
  const trpc = useTrpc()
  const { brand } = useBrandAndOrganization()
  const { data } = trpc.prompts.loadPromptTableData.useQuery({ limit: 10, cursor: undefined, topic, brandId: brand.id })
  const hasVolume = data?.some(p => p.volumeScoreNormalized > 0)
  return (
    <div className="flex flex-col gap-2">
      <TableContainer>
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Prompt</Table.HeaderCell>
              <Table.HeaderCell>Topic</Table.HeaderCell>
              <Table.HeaderCell>Average Rank</Table.HeaderCell>
              <Table.HeaderCell>Visibility Percentage</Table.HeaderCell>
              {hasVolume && <Table.HeaderCell>Volume</Table.HeaderCell>}
              {actions && <Table.HeaderCell>Actions</Table.HeaderCell>}
              {/* <Table.HeaderCell>Trend</Table.HeaderCell> */}
            </Table.Row>
          </Table.Header>
          {data && data.length > 0 && (
            <Table.Body>
              {data.map((prompt) => (
                <Table.Row key={prompt.id} id={prompt.id}>
                  <Table.Cell className="font-medium">
                    <Prompt id={prompt.id} prompt={prompt.prompt} size="sm" />
                  </Table.Cell>
                  <Table.Cell>
                    <Topic topic={prompt.topic} />
                  </Table.Cell>
                  <Table.Cell>
                    {prompt.occurrencePercentage > 0 && (
                      <span className={prompt.averageRank <= 5 ? 'text-green-600' : prompt.averageRank >= 20 ? 'text-blue-600' : 'text-gray-600'}>
                        {(prompt.averageRank + 1).toFixed(1)}
                      </span>
                    )}
                    {prompt.occurrencePercentage <= 0 && (
                      <>-</>
                    )}
                  </Table.Cell>
                  <Table.Cell>
                    <span className={prompt.occurrencePercentage > 0.4 ? 'text-green-600' : prompt.occurrencePercentage >= 0.2 ? 'text-blue-600' : 'text-gray-600'}>
                      {prompt.occurrencePercentage <= 0 ? '-' : `${Math.floor(prompt.occurrencePercentage * 100)}%`}
                    </span>
                  </Table.Cell>
                  {hasVolume && <Table.Cell><TemporaryFormatVolumeScore score={prompt.volumeScoreNormalized} /></Table.Cell>}
                  {actions && <Table.Cell>{actions(prompt)}</Table.Cell>}
                </Table.Row>
              ))}
            </Table.Body>
          )}
        </Table>
        {data && data.length === 0 && (
          <EmptyContainer>
            {emptyState?.() ?? (
              <span>No prompts found</span>
            )}
          </EmptyContainer>
        )}
      </TableContainer>
      {/* <Table.Pagination
        hasNext={pagination.hasNext}
        hasPrevious={pagination.hasPrevious}
        onNext={() => pagination.seekRelative(1)}
        onPrevious={() => pagination.seekRelative(-1)}
        actions={tableActions}
      /> */}
    </div>
  )
}