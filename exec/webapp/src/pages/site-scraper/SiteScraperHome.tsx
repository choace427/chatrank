import { Button, Flex, Card, HealthBar, Table, Notice, PageLayout } from '@chatrank/ui-kit'
import { util } from '@chatrank/ui-kit'
import { Await, Link } from 'react-router'
import { Suspense, useState, useRef } from 'react'
import { useTrpc } from '@/infra/trpc'
import { NavArrowRight, Check, Globe } from 'iconoir-react'

import { useBrandAndOrganization } from '@/services/session/useSession'

const defaultData = { jobs: [], limits: { exceededDaily: false, exceededWeekly: false } }

export const SiteScraperHome = () => {
  const trpc = useTrpc()
  const { brand } = useBrandAndOrganization()
  const brandId = brand.id
  const createJob = trpc.scraper.createJob.useMutation()
  const listJobs = trpc.scraper.listJobs.useQuery({ brandId })
  const { jobs, limits } = listJobs.data ?? defaultData
  const lastSubmit = useRef(0)
  const [submitting, setSubmitting] = useState(false)
  // refetch jobs every 2 seconds while there are pending jobs
  util.useIntervalWhile(() => listJobs.refetch(), 2_000, () => {
    return jobs?.some(job => job.progress < 1) ?? false
  })

  const hasDomain = !!brand.domain

  return (
    <PageLayout.Container>
      <PageLayout.PageHeader>
        <Flex direction='horizontal' gap="md" className="items-center justify-between">
          <PageLayout.Title>Site Scraper</PageLayout.Title>
          <form
            method="post"
            onSubmit={async (event) => {
              event.preventDefault()
              lastSubmit.current = Date.now()
              setSubmitting(true)
              await createJob.mutateAsync({ brandId, rootUrl: brand.domain ?? '' })
              listJobs.refetch()
            }}
          >
            <Suspense
              fallback={
                <Button
                  type="submit"
                  disabled
                >
                  Run Scraper
                </Button>
              }
            >
              <Await resolve={limits}>
                {(limits) => (
                  <>
                    <Button
                      type="submit"
                      disabled={submitting || limits.exceededDaily || limits.exceededWeekly || !hasDomain}
                    >
                      Run Scraper
                    </Button>
                    {limits.exceededDaily && <p className="text-sm text-gray-500">Daily limit exceeded</p>}
                    {limits.exceededWeekly && <p className="text-sm text-gray-500">Weekly limit exceeded</p>}
                  </>
                )}
              </Await>
            </Suspense>
          </form>
        </Flex>
      </PageLayout.PageHeader>
      <PageLayout.Description>
        The site scraper will scrape the content of your entire website and generate insights to be used accross the ChatRank.
      </PageLayout.Description>
      {!hasDomain && (
        <Notice color="orange" className='mt-6' icon={Globe}>
          <Notice.Title>Almost there! You’ll need to set up your domain first.</Notice.Title>
          <Notice.Body>
            We need to know your domain in order to scrape the content from your website.
          </Notice.Body>
          <Notice.CTAFooter>
            {`Setup your domain in your`}&nbsp;
            <Notice.CTALink to={`/b/${brandId}/settings`}>
              brand settings
            </Notice.CTALink>
          </Notice.CTAFooter>
          
        </Notice>
      )}
      {hasDomain && (
        <>
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2">Jobs</h3>
            <Suspense fallback={<div>Loading...</div>}>
              <Await resolve={jobs}>
                {(jobs) => (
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
                        {jobs.map(job => (
                          <Table.Row key={job.id}>
                            <Table.Cell>
                              <div className='text-sm text-gray-800 font-medium'>
                                {job.metadata.url ? (new URL(job.metadata.url)).hostname : 'N/A'}
                              </div>
                            </Table.Cell>
                            <Table.Cell>
                              <div className='text-sm text-gray-500'>
                                {new Date(job.started).toLocaleString()}
                              </div>
                            </Table.Cell>
                            <Table.Cell>
                              {Object.keys(job.counts).sort().map(key => (
                                <div className='text-sm text-gray-500' key={key}>
                                  {`${key}: ${job.counts[key]}`}
                                </div>
                              ))}
                            </Table.Cell>
                            <Table.Cell>
                              {job.progress === 1 ? (
                                <Check className="text-green-500 w-4 h-4" />
                              ) : (
                                <div className="flex flex-row items-center gap-2">
                                  <div className="text-sm text-gray-500 w-8">{`${Math.floor(job.progress * 100)}%`}</div>
                                  <HealthBar containerClassName="w-20" value={job.progress} />
                                </div>
                              )}
                            </Table.Cell>
                            <Table.Cell>
                              <Link to={`/b/${brandId}/site-scraper/${job.id}`}>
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
                )}
              </Await>
            </Suspense>
          </div>
          <Notice color="gray" className='mt-6'>
            {`The site scraper uses the user agent `}
            <span className="text-sm font-medium">ChatRankBot</span>
            {` If you are missing pages from your scraping result, please ensure this bot is allowed to scrape in your robots.txt file.`}
          </Notice>
        </>
      )}
    </PageLayout.Container>
  )
}
