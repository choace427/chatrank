import { styled } from '@chatrank/styled'
import { Flex, Button, PageLayout, Tooltip } from '@chatrank/ui-kit'
import { Settings, NavArrowRight } from 'iconoir-react'
import { Link, useSearchParams } from 'react-router'

import { PromptsList } from '@/components/data/prompts/PromptsList'
import { TopicsList } from '@/components/data/topics/TopicsList'
import { BigTrendLines } from '~/components/trend-lines/BigTrendLines'
import { useBrandAndOrganization } from '@/services/session/useSession'
import { useMemo } from 'react'
import { useTrpc } from '@/infra/trpc'
import { GettingStarted } from '@/pages/onboarding/GettingStarted'

const HeaderTitleContainer = styled.div('flex flex-col items-start gap-1')
const Header = styled.div('flex flex-row mb-8 gap-4 items-center')
const Title = styled.h1('text-3xl font-semibold text-gray-900')
const Description = styled.p('text-sm text-gray-700')
const HeaderImage = styled.img('w-16 h-16 rounded-lg object-cover')
const EmptyContainer = styled.div('w-full flex flex-col items-center justify-center gap-1 p-8')
const TitleContainer = styled.div('flex flex-row items-center gap-3')

const ChartsContainer = styled.div('grid grid-cols-2 gap-4 mb-8')
const BrandWebsitePill = styled.a('border hover:border-gray-300 border-transparent border-dashed rounded-md px-1 py-0.5 text-xs')
const DataFreshnessNote = styled.span('opacity-50 text-xs')

export function BrandDashboard() {
  const { brand, organization } = useBrandAndOrganization()
  const [searchParams] = useSearchParams()
  const showNewUserOnboarding = searchParams.get('showNewUserOnboarding') === 'true' || !organization.isPlanPaymentActive
  const trimmedWebsite = useMemo(() => brand.domain?.replace('https://', '')?.replace('www.', '').replace(/\/$/, ''), [brand.domain])
  const trpc = useTrpc()
  const topicGraph = trpc.charts.loadBigTrendGraph.useQuery({ brandId: brand.id, cohort: 'topic' })
  const modelGraph = trpc.charts.loadBigTrendGraph.useQuery({ brandId: brand.id, cohort: 'model' })
  return (
    <PageLayout.Container>
      <Header>
        {brand.imageUri && <HeaderImage src={brand.imageUri} />}
        <HeaderTitleContainer>
          <TitleContainer>
            <Title>{brand.name}</Title>
            <Button variant="secondary" size="xs" onClick={() => window.location.href = `/b/${brand.id}/settings`}>
              <Settings className="w-3 h-3" />
              Settings
            </Button>
            {(showNewUserOnboarding || !brand.currentSnapshotDate) && <GettingStarted forceOpen={showNewUserOnboarding} />}
          </TitleContainer>
          <Description>
            {brand.domain && <BrandWebsitePill href={brand.domain}>{trimmedWebsite}</BrandWebsitePill>}
            &nbsp;
            {brand.currentSnapshotDate && <DataFreshnessNote>rankings as of {brand.currentSnapshotDate}</DataFreshnessNote>}
            <Tooltip content="Contact Chatrank Support to update data">
              {!brand.currentSnapshotDate && <DataFreshnessNote>no data available</DataFreshnessNote>}
            </Tooltip>
          </Description>
        </HeaderTitleContainer>
      </Header>

      <ChartsContainer>
        <BigTrendLines
          title="Model Visibility"
          subtitle={`How often ${brand.name} is included in top 20 results`}
          data={modelGraph}
          dataType="percentage"
          entityType="model"
        />
        <BigTrendLines
          title="Topic Visibility"
          subtitle={`How often ${brand.name} is included in top results`}
          data={topicGraph}
          dataType="percentage"
          entityType="topic"
        />
      </ChartsContainer>
      <Flex direction="vertical" gap="xl">
        <div>
          <Link
            to={`/b/${brand.id}/topics`}
            className="text-lg font-semibold text-gray-600 hover:text-gray-800 mb-2 flex items-center gap-1 group"
          >
            Topics
            <NavArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300 opacity-0 group-hover:opacity-100" />
          </Link>
          <TopicsList
            emptyState={() => <div>No topics found</div>}
          />
        </div>
        <div>
          <Link
            to={`/b/${brand.id}/prompts`}
            className="text-lg font-semibold text-gray-600 hover:text-gray-800 mb-2 flex items-center gap-1 group"
          >
            Prompts
            <NavArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300 opacity-0 group-hover:opacity-100" />
          </Link>
          <PromptsList
            emptyState={() => <EmptyContainer>No Prompts Found</EmptyContainer>}
          />
        </div>
      </Flex>
    </PageLayout.Container>
  )
}