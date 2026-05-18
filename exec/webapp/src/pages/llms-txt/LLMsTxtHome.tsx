import { styled } from '@chatrank/styled'
import { PageLayout } from '@chatrank/ui-kit'
import { ArrowRight, ArrowUpRightSquare } from 'iconoir-react'
import { useTrpc } from '@/infra/trpc'
import { useParams, Link } from 'react-router'

const Body = styled.div('mt-6 max-w-3xl')
const Explanation = styled.p('text-gray-700 text-lg leading-relaxed mb-6')
const Highlight = styled.span('text-orange-500 font-medium')
const InfoBox = styled.div('bg-gray-50 p-6 rounded-lg border border-gray-200 mt-4')
const InfoTitle = styled.h3('text-lg font-medium text-gray-900 mb-2')
const CardGrid = styled.div('grid grid-cols-1 md:grid-cols-2 gap-6 mt-4 mb-6')
const Card = styled(Link)('block relative overflow-hidden rounded-lg border border-gray-200 p-6 hover:border-orange-500 transition-colors transition-opacity group')
const CardHeader = styled.div('flex items-center justify-between mb-1')
const CardTitle = styled.h3('text-lg font-medium text-gray-900 relative z-10 group-hover:text-orange-500')
const CardDescription = styled.p('text-sm text-gray-600 relative z-10 group-hover:text-orange-500/60')
const SectionHeader = styled.h2('text-xl font-medium text-gray-900 mb-4 mt-8')
const ExternalLink = styled(ArrowUpRightSquare)('h-5 w-5 text-gray-400 group-hover:text-orange-500')

export const LLMsTxtHome = () => {
  const tprc = useTrpc()
  const { brandId } = useParams()
  if (!brandId) {
    throw new Error('No brandId')
  }
  const { data, isLoading } = tprc.scraper.listJobs.useQuery({ brandId })
  const hasData = data && data.jobs.length > 0
  
  return (
    <PageLayout.Container>
      <PageLayout.PageHeader>
        <PageLayout.HeaderTop>
          <PageLayout.HeaderTitleContainer>
            <PageLayout.TitleContainer>
              <PageLayout.Title>LLMs.txt</PageLayout.Title>
              <PageLayout.Description>A simple way to help AI understand your website</PageLayout.Description>
            </PageLayout.TitleContainer>
          </PageLayout.HeaderTitleContainer>
        </PageLayout.HeaderTop>
      </PageLayout.PageHeader>
      <Body>
        {!isLoading && hasData && (
          <>
            <SectionHeader>View your files</SectionHeader>
            <CardGrid>
              <Card to="llms.txt">
                <CardHeader>
                  <CardTitle>llms.txt</CardTitle>
                  <ExternalLink />
                </CardHeader>
                <CardDescription>Core website guide for AI models</CardDescription>
              </Card>
              <Card to="https://chatrank.ai/downloads/plugins/wordpress/chatrank.zip">
                <CardHeader>
                  <CardTitle>WordPress Plugin</CardTitle>
                  <ExternalLink />
                </CardHeader>
                <CardDescription>Install our plugin to automatically generate your LLMs.txt file</CardDescription>
              </Card>
            </CardGrid>
          </>
        )}
        {!isLoading&& !hasData && (
          <div className="text-center py-12 border border-gray-200 bg-white rounded-lg mb-6">
            <h2 className="text-xl font-medium text-gray-900 mb-3">Get Started with LLMs.txt</h2>
            <p className="text-gray-600 mb-6">First, scrape your website to generate your LLMs.txt file</p>
            <Link 
              to={`/b/${brandId}/site-scraper`}
              className="inline-flex items-center px-4 py-2 rounded-md bg-orange-500 text-white hover:bg-orange-600 transition-colors"
            >
              Go to Site Scraper
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        )}        
        <Explanation>
          An <Highlight>LLMs.txt</Highlight> file is like a guide for AI models that visit your website. It provides a clear, concise summary of your site's content and structure, helping AI better understand and navigate your information. Just like how robots.txt helps search engines, LLMs.txt helps AI models find and use your content more effectively.
        </Explanation>
        <InfoBox>
          <InfoTitle>Key Benefits</InfoTitle>
          <ul className="list-disc pl-5 text-gray-700 space-y-2">
            <li>Makes your content more accessible to AI tools</li>
            <li>Provides clean, structured information in markdown format</li>
            <li>Helps AI find the most relevant documentation and resources</li>
          </ul>
        </InfoBox>
      </Body>
    </PageLayout.Container>
  )
}
