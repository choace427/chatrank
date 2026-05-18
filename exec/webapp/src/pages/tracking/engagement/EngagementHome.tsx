import { PageLayout } from '@chatrank/ui-kit'
import { styled } from '@chatrank/styled'
import { useTrpc } from '~/infra/trpc'
import { useBrandAndOrganization } from '~/services/session/useSession'
import { EngagementGraph } from './EngagementGraph'
import TopPages from './TopPages'
import { EngagementFilterBar } from './EngagementFilterBar'

const GraphContainer = styled.div('grid grid-cols-1 gap-4')
const PageVStack = styled.div('space-y-4')

const showFilterBar = false

export function EngagementHome() {
  const trpc = useTrpc()
  const { brandId } = useBrandAndOrganization()
  const data = trpc.engagement.loadEngagementData.useQuery({ brandId })
  const topPages = trpc.engagement.loadTopPages.useQuery({ brandId })  

  return (
    <PageLayout.Container>
      <PageLayout.PageHeader>
        <PageLayout.HeaderTop>
          <PageLayout.HeaderTitleContainer>
            <PageLayout.Title>Engagement</PageLayout.Title>
            <PageLayout.Description>
              Track sessions referred from ChatGPT
            </PageLayout.Description>
          </PageLayout.HeaderTitleContainer>
        </PageLayout.HeaderTop>
      </PageLayout.PageHeader>

      {showFilterBar && (
        <PageLayout.ActionsRow>
          <EngagementFilterBar />
        </PageLayout.ActionsRow>
      )}
      <PageVStack>
        <GraphContainer>
          <EngagementGraph data={data.data} />
        </GraphContainer>
        <TopPages data={topPages?.data} />
      </PageVStack>

      {data.error && (
        <div className="text-red-500">
          Error: {data.error.message}
        </div>
      )}
    </PageLayout.Container>
  )
}