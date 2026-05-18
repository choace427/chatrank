
import { styled } from '@chatrank/styled'
import { Card, HealthBar, Table, Notice, PageLayout, Flex } from '@chatrank/ui-kit'
import { useSearchParams, useParams } from 'react-router'
import { useMemo, Fragment } from 'react'
import { NavArrowRight, Check, Xmark, HomeAlt } from 'iconoir-react'
import { useTrpc, trpcApi } from '@/infra/trpc'
import { useBrandAndOrganization } from '@/services/session/useSession'

const PathNamePart = styled.span('text-gray-500 font-regular')
const PathNameLink = styled.a('text-sm text-gray-800 font-medium hover:underline max-w-40 overflow-hidden overflow-ellipsis flex items-center gap-2')


type Task = Awaited<Awaited<ReturnType<typeof trpcApi.scraper.loadJob.query>>['tasks']>[number]
const SiteScraperRow = ({ task }: { task: Task }) => {
  let status: 'running' | 'success' | 'error' = 'running'
  if (task.progress === 1) {
    status = task.status === 'completed' ? 'success' : 'error'
  }

  const url = task.metadata?.payload?.job?.url ?? task.metadata?.message?.url ?? task.metadata?.url
  const displayUrlParts = useMemo(() => {
    if (url) {
      const parsed = new URL(url)
      return (parsed.pathname ?? '').replace(/\/$/, '').split('/')
    }
    return [url]
  }, [url])
  const isHome = displayUrlParts.length === 1 && displayUrlParts[0] === ''
  return (
    <Table.Row key={task.id}>
      <Table.Cell>
        <Flex
          direction="horizontal"
          className='overflow-hidden items-center'
        >
          {isHome &&(
            <PathNameLink
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <HomeAlt className="inline size-4 mb-0.5" />
              /
            </PathNameLink>
          )}
          {!isHome && displayUrlParts.map((part, index) => {
            const isLast = index === displayUrlParts.length - 1
            const isFirst = index === 0
            const isMiddle = (!isFirst && !isLast)
            return (
              <Fragment key={index}>
                {!isLast && <PathNamePart>{part}</PathNamePart>}
                {isMiddle && <NavArrowRight className="inline w-3 h-3 text-gray-500" />}
                {isLast && (
                  <PathNameLink
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {part}
                  </PathNameLink>
                )}
              </Fragment>
            )
          })}
        </Flex>
      </Table.Cell>
      <Table.Cell>
        {status === 'success' && (
          <Check className="text-green-500 w-4 h-4" />
        )}
        {status === 'error' && (
          <Xmark className="text-red-500 w-4 h-4" />
        )}
        {status === 'running' && (
          <div className="flex flex-row items-center gap-2">
            <div className="text-sm text-gray-500 w-8">{`${Math.floor(task.progress * 100)}%`}</div>
            <HealthBar containerClassName="w-20" value={task.progress} />
          </div>
        )}
      </Table.Cell>
    </Table.Row>
  )
}

export const SiteScraperDetails = () => {
  const trpc = useTrpc()
  const { jobId } = useParams()
  const { brandId } = useBrandAndOrganization()
  if (!jobId) {
    throw new Error('No job id')
  }
  const [searchParams, setSearchParams] = useSearchParams()
  const page = searchParams.get('page')
  const currentPage = page ? Number(page) : 1
  const { data, isLoading } = trpc.scraper.loadJob.useQuery({ brandId, jobId, pageNumber: currentPage })
  console.log(data)

  return (
    <PageLayout.Container>
      <PageLayout.PageHeader>
        <PageLayout.HeaderTop>
          <PageLayout.HeaderTitleContainer>
            <PageLayout.BackButton to={`/b/${brandId}/site-scraper`}>
              Back to Site Scraper
            </PageLayout.BackButton>
            <PageLayout.Title>Site Scraper</PageLayout.Title>
          </PageLayout.HeaderTitleContainer>
        </PageLayout.HeaderTop>
      </PageLayout.PageHeader>
      <PageLayout.Description>
        The site scraper will scrape the content of your entire website and generate insights to be used accross the ChatRank.
      </PageLayout.Description>
      <div className="mt-6">
        <h3 className="text-lg font-semibold mb-2">Jobs</h3>
        {isLoading && <div>Loading...</div>}
        {data && (
          <>
            <Table.Pagination
                hasNext={data.tasks.length > 9}
                hasPrevious={data.pageNumber > 1}
                onNext={() => {
                  setSearchParams({
                    page: String(currentPage + 1)
                  })
                }}
                onPrevious={() => {
                  setSearchParams({
                    page: String(currentPage - 1)
                  })
                }}
              />  
            <Card className="mt-4">              
              <Table>
                <Table.Header>
                  <Table.HeaderCell>Page</Table.HeaderCell>
                  <Table.HeaderCell>Progress</Table.HeaderCell>
                </Table.Header>
                <Table.Body>
                  {data.tasks.map(task => <SiteScraperRow task={task} key={task.id} />)}
                </Table.Body>
              </Table>
            </Card>
          </>
        )}
      </div>
      <Notice color="gray" className='mt-6'>
        {`The site scraper uses the user agent `}
        <span className="text-sm font-medium">ChatRankBot</span>
        {` If you are missing pages from your scraping result, please ensure this bot is allowed to scrape in your robots.txt file.`}
      </Notice>
    </PageLayout.Container>
  )
}
