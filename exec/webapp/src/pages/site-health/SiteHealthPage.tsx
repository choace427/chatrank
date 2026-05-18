
import { Card, Table, PageLayout } from '@chatrank/ui-kit'
import { useParams } from 'react-router'
import { useTrpc, trpcApi } from '@/infra/trpc'
import { useBrandAndOrganization } from '@/services/session/useSession'


type Validation = Awaited<Awaited<ReturnType<typeof trpcApi.scraper.loadValidations.query>>['validations']>[number]
const ValidationRow = ({ validation }: { validation: Validation }) => {
  return (
    <Table.Row key={validation.id}>
      <Table.Cell>
        {validation.level}
      </Table.Cell>
      <Table.Cell>
        {validation.rule}
      </Table.Cell>
    </Table.Row>
  )
}

export const SiteHealthPage = () => {
  const trpc = useTrpc()
  const { pageId } = useParams()
  const { brandId } = useBrandAndOrganization()
  if (!pageId) {
    throw new Error('No page id')
  }
  const { data, isLoading } = trpc.scraper.loadPage.useQuery({ brandId, pageId })
  const { data: validations } = trpc.scraper.loadValidations.useQuery({ brandId, pageId })
  console.log(data)

  return (
    <PageLayout.Container>
      <PageLayout.PageHeader>
        <PageLayout.HeaderTop>
          <PageLayout.HeaderTitleContainer>
            <PageLayout.BackButton to={`/b/${brandId}/site-health`}>
              Back to Site Health
            </PageLayout.BackButton>
            <PageLayout.Title>Site Health</PageLayout.Title>
          </PageLayout.HeaderTitleContainer>
        </PageLayout.HeaderTop>
      </PageLayout.PageHeader>
      <PageLayout.Description>
        The site health will analyze the content of your entire website and generate insights to be used accross the ChatRank.
      </PageLayout.Description>
      <div className="mt-6">
        <h3 className="text-lg font-semibold mb-2">Validations</h3>
        {isLoading && <div>Loading...</div>}
        {validations && (
          <Card className="mt-4">              
            <Table>
              <Table.Header>
                <Table.HeaderCell>Rule</Table.HeaderCell>
                <Table.HeaderCell>Level</Table.HeaderCell>
              </Table.Header>
              <Table.Body>
                {validations?.validations.map(validation => <ValidationRow validation={validation} key={validation.id} />)}
              </Table.Body>
            </Table>
          </Card>
        )}
      </div>
    </PageLayout.Container>
  )
}
