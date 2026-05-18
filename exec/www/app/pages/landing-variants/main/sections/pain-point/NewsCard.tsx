import { styled } from '@chatrank/styled'
import { Heading, Text } from '~/rocket-pack'


const BoldSection = styled.span('font-semibold italic')

const stories = [
  {
    breakingNewsBanner: 'SEARCH TRENDS',
    breakingNewsBannerClassName: 'text-orange-600',
    title: <span><BoldSection>93%</BoldSection> of GenZ Americans use ChatGPT or other AI tools</span>,
    snippet: 'AI chat becoming primary source for information for young leaders',
    containerClass: 'from-orange-500 to-orange-600 border-orange-500 bg-orange-50',
    link: 'https://www.googlecloudpresscorner.com/2024-11-25-New-research-from-Google-Workspace-and-The-Harris-Poll-shows-rising-leaders-are-embracing-AI-to-drive-impact-at-work',
  },
  {
    breakingNewsBanner: 'GOOGLE AI OVERVIEWS',
    breakingNewsBannerClassName: 'text-blue-600',
    title: <span><BoldSection>47%</BoldSection> of Google searches now contain AI overviews</span>,
    snippet: 'Traditional SEO strategies becoming obsolete',
    containerClass: 'from-blue-500 to-blue-600 border-blue-500 bg-blue-50',
    link: 'https://www.searchenginejournal.com/study-google-ai-overviews-appear-in-47-of-search-results/535096/',
  },
  {
    breakingNewsBanner: 'MARKET SHIFT',
    breakingNewsBannerClassName: 'text-green-600',
    title: <span><BoldSection>92%</BoldSection> of Fortune 500 companies use OpenAI in their workflows</span>,
    snippet: 'Leading companies are relying on AI for key decision making',
    containerClass: 'from-green-500 to-green-600 border-green-500 bg-green-50',
    link: 'https://www.axios.com/2024/08/29/openai-chatgpt-200-million-weekly-active-users',
  },
  {
    breakingNewsBanner: 'PURCHASING SHIFT',
    breakingNewsBannerClassName: 'text-purple-600',
    title: <span><BoldSection>41%</BoldSection> of consumers use an AI tool like ChatGPT to research</span>,
    snippet: 'Users are increasingly relying on AI for decision making',
    containerClass: 'from-purple-500 to-purple-600 border-purple-500 bg-purple-50',
    link: 'https://www.forbes.com/sites/rogerdooley/2024/11/23/5-takeaways-from-an-ai-in-shopper-experience-study/?utm_source=chatgpt.com#:~:text=41%25%20of%20respondents%20reported%20they%20are%20likely%20to%20use%20an%20AI%20tool%20like%20ChatGPT%20to%20research',
  },
]

const SectionContainer = styled.div('')
const TeaseLineContainer = styled.div('flex flex-col items-center justify-center gap-2 max-md:hidden')
const NewsScroller = styled.div('grid grid-cols-4 overflow-x-scroll py-1 gap-4 pb-6 hide-scrollbar')
const NewsCardContainer = styled.a('h-full flex flex-col rounded-xl shadow-lg border-2 border-gradient-tr hover:shadow-xl transition-all transform hover:-translate-y-1')
const Gap = styled.div('grow shrink h-full w-full')
const BottomBar = styled.div('h-[2px] bg-gradient-to-r')
const NewsBodyWrapper = styled.div('p-4 space-y-1 text-left')

type NewsCardProps = {
  breakingNewsBanner: string
  link: string
  breakingNewsBannerClassName: string
  title: string | React.ReactNode
  snippet: string
  containerClass: string
}

export const NewsCard = (props: NewsCardProps) => {
  return (
    <NewsCardContainer href={props.link} target="_blank" rel="noopener noreferrer" className={props.containerClass}>
      <NewsBodyWrapper>
        <Text size="xs" className={`${props.breakingNewsBannerClassName} font-semibold`}>{props.breakingNewsBanner}</Text>
        <Heading level={3} size="sm">{props.title}</Heading>
      </NewsBodyWrapper>
      <Gap />
      <BottomBar />
    </NewsCardContainer>
  )
}

export const NewsCardTeaser = () => {
  return (
    <SectionContainer>
      <TeaseLineContainer>
        <Text size="md" className="text-gray-600 italic" style={{ fontFamily: 'Georgia, serif' }}>Don’t just take our word for it!</Text>
      </TeaseLineContainer>
    </SectionContainer>
  )
}

export const NewsCardsBar = () => {
  return (
    <SectionContainer>
      <NewsScroller>
        {stories.map((story) => (
          <NewsCard key={story.breakingNewsBanner} {...story} />
        ))}
      </NewsScroller>
    </SectionContainer>
  )
}