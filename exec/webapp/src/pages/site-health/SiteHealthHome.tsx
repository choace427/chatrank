import { Card, Table, PageLayout } from '@chatrank/ui-kit'
import { Link } from 'react-router'
import { useMemo } from 'react'
import { useTrpc } from '@/infra/trpc'
import { NavArrowRight, Check } from 'iconoir-react'

import { useBrandAndOrganization } from '@/services/session/useSession'

export const SiteHealthHome = () => {
  const trpc = useTrpc()
  const { brand } = useBrandAndOrganization()
  const brandId = brand.id
  const listJobs = trpc.scraper.listPages.useQuery({ brandId })
  const { items } = listJobs?.data ?? {}
  const pages = useMemo(() => items ?? [], [items])

  return (
    <PageLayout.Container>
      <PageLayout.PageHeader>
        <PageLayout.Title>Site Health</PageLayout.Title>
      </PageLayout.PageHeader>
      <PageLayout.Description>
        The site scraper will scrape the content of your entire website and generate insights to be used accross the ChatRank.
      </PageLayout.Description>
      <Card>
        <Table>
          <Table.Header>
            <Table.HeaderRow>
              <Table.HeaderCell>Website</Table.HeaderCell>
              <Table.HeaderCell>Date</Table.HeaderCell>
              <Table.HeaderCell>Pages Scraped</Table.HeaderCell>
              <Table.HeaderCell>Progress</Table.HeaderCell>
              <Table.HeaderCell></Table.HeaderCell>
            </Table.HeaderRow>
          </Table.Header>
          <Table.Body>
            {pages.map(page => (
              <Table.Row key={page.id}>
                <Table.Cell>
                  <div className='text-sm text-gray-800 font-medium'>
                    {page.url ? (new URL(page.url)).pathname : 'N/A'}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className='text-sm text-gray-500'>
                    {new Date(page.updated).toLocaleString()}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  {page.isInLatestScan ? (
                    <Check className="text-green-500 w-4 h-4" />
                  ) : (
                    <div className="flex flex-row items-center gap-2">
                      <div className="text-sm text-gray-500 w-8">View</div>
                      <NavArrowRight className="text-gray-500 w-4 h-4" />
                    </div>
                  )}
                </Table.Cell>
                <Table.Cell>
                  {page.unscrapableRule}
                </Table.Cell>
                <Table.Cell>
                  <Link to={`/b/${brandId}/site-health/${page.id}`}>
                    <div className="flex flex-row items-center gap-2">
                      <div className="text-sm text-gray-500 w-8">View</div>
                      <NavArrowRight className="text-gray-500 w-4 h-4" />
                    </div>
                  </Link>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Card>
    </PageLayout.Container>
  )
}
