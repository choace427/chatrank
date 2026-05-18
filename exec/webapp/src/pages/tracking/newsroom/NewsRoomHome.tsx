import { useState, useCallback, useRef } from 'react'
import { styled } from '@chatrank/styled'
import { Card, Flex, Button, PageLayout, Pill } from '@chatrank/ui-kit'
import { useBrandAndOrganization } from '~/services/session/useSession'
import { useTrpc } from '~/infra/trpc'

const NewsCard = styled(Card)('group hover:border-orange-500 transition-all duration-200 py-4 px-6')
const NewsTitle = styled.a('text-lg font-semibold text-gray-900 group-hover:text-orange-500')
const NewsDomain = styled.div('text-sm text-gray-600')
const NewsSnippet = styled.p('text-sm text-gray-600 line-clamp-3')
const SearchContainer = styled.div('flex flex-col gap-4 w-full')
const BrandToggleContainer = styled.div('flex-shrink flex gap-2 flex-wrap')
const SearchInputContainer = styled.div('flex-grow')
const NewsList = styled.div('mt-6 flex flex-col gap-4')
const FaviconImage = styled.img('w-6 h-6 rounded-sm')
const NewsLink = styled.div('block no-underline')
const Input = styled.input(`
  w-full
  px-4
  py-2
  text-sm
  border
  border-gray-200
  rounded-lg
  focus:outline-none
  focus:ring-2
  focus:ring-orange-500
  focus:border-transparent
  placeholder:text-gray-500
  bg-white
  disabled:bg-gray-50
  disabled:cursor-not-allowed
  transition-all
  duration-200
`)

export function NewsRoomHome() {
  const trpc = useTrpc()
  const { brand } = useBrandAndOrganization()
  // availableBrands: Promise<{ brand: string }[]>
  const [selectedBrand, setSelectedBrand] = useState<string | undefined>(undefined)
  const [searchQuery, setSearchQuery] = useState('')
  const newsroomStoriesData = trpc.citations.loadNewsroomStories.useQuery({
    brandId: brand.id,
    brands: selectedBrand ? [selectedBrand] : [],
    query: searchQuery,
    limit: 20,
    offset: 0,
  })

  const [query, setQueryState] = useState('')
  const queryRef = useRef(query)
  const throttleRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastUpdate = useRef(0)
  const onBrandToggle = useCallback((brand: string) => {
    setSelectedBrand(selectedBrand === brand ? undefined : brand)
  }, [selectedBrand])
  const setQuery = useCallback((query: string) => {
    queryRef.current = query
    setQueryState(query)
    const now = Date.now()
    const timeSince = (now - lastUpdate.current)
    if (timeSince > 300) {
      lastUpdate.current = now
      setSearchQuery(query)
      return
    }

    if (throttleRef.current) {
      return
    }

    throttleRef.current = setTimeout(() => {
      lastUpdate.current = Date.now()
      setSearchQuery(queryRef.current)
      throttleRef.current = null
    }, 300)

    return () => {
      if (throttleRef.current) {
        clearTimeout(throttleRef.current)
        throttleRef.current = null
      }
    }
  }, [])

  const availableBrandsData = trpc.citations.loadTopBrands.useQuery({ brandId: brand.id })

  return (
    <PageLayout.Container>
      <PageLayout.PageHeader>
        <PageLayout.HeaderTop>
          <PageLayout.HeaderTitleContainer>
            <PageLayout.Title>Newsroom</PageLayout.Title>
            <PageLayout.Description>
              Track news and mentions across different brands
            </PageLayout.Description>
          </PageLayout.HeaderTitleContainer>
        </PageLayout.HeaderTop>

        <SearchContainer>
          <SearchInputContainer>
            <Input
              type="text"
              placeholder="Search news stories..."
              value={query}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
            />
          </SearchInputContainer>

          <BrandToggleContainer>
            <Button
              size="xs"
              variant={selectedBrand ? 'secondary' : 'primary'}
              onClick={() => setSelectedBrand(undefined)}
            >
              All Brands
            </Button>
            {availableBrandsData.data && (
                <>
                  {!availableBrandsData.data.find(b => b.brand.toLocaleLowerCase() === brand.name.toLocaleLowerCase()) && (
                    <Button
                      size="xs"
                      variant={selectedBrand === 'my-brand' ? 'primary' : 'secondary'}
                      onClick={() => onBrandToggle('my-brand')}
                    >
                      {brand.name}
                    </Button>
                  )}
                  {availableBrandsData.data.map(({ brand: brandName }) => (
                    <Button
                      key={brandName}
                      size="xs"
                      variant={selectedBrand === brandName ? 'primary' : 'secondary'}
                      onClick={() => onBrandToggle(brandName)}
                    >
                      {brandName}
                    </Button>
                  ))}
                </>
            )}
          </BrandToggleContainer>
        </SearchContainer>
      </PageLayout.PageHeader>

      <NewsList>
        {newsroomStoriesData.isLoading && <div>Loading</div>}
        {newsroomStoriesData.error && <div>Error</div>}
        {newsroomStoriesData.data && (
          <>
            {newsroomStoriesData.data.map((story) => (
              <NewsCard key={story.id}>
                <NewsLink>
                  <Flex gap="md" direction="vertical">
                    <Flex gap="lg" direction="horizontal" className="items-center">
                      <FaviconImage
                        src={`https://s2.googleusercontent.com/s2/favicons?domain=${story.domain}&sz=512`}
                        alt={`${story.domain} favicon`}
                      />
                      <div>
                        <NewsTitle href={story.url} target="_blank" rel="noopener noreferrer">{story.title}</NewsTitle>
                        <Flex direction="horizontal" gap="md">
                          <NewsDomain>{story.domain}</NewsDomain>
                          {story.contentFormat !== 'unknown' && <Pill size="xs" color="gray">{story.contentFormat}</Pill>}
                          {story.contentPlacement !== 'unknown' && <Pill size="xs" color="gray">{story.contentPlacement}</Pill>}
                          {story.contentSourceType !== 'unknown' && <Pill size="xs" color="gray">{story.contentSourceType}</Pill>}
                        </Flex>
                      </div>
                    </Flex>
                    <div>
                      <NewsSnippet>{story.snippet}</NewsSnippet>
                    </div>
                    <Flex direction="horizontal" wrap className="items-center" gap="md">
                      {story.brands.results.map((referencedBrand) => (
                        <Button
                          key={referencedBrand.brand}
                          size="xs"
                          className="whitespace-nowrap"
                          variant={selectedBrand === referencedBrand.brand ? 'primary' : 'tertiary'}
                          onClick={(e) => {e.preventDefault(); e.stopPropagation(); onBrandToggle(referencedBrand.brand)}}
                        >
                          {referencedBrand.brand}
                        </Button>
                      ))}
                    </Flex>
                  </Flex>
                </NewsLink>
              </NewsCard>
            ))}
          </>
        )}
      </NewsList>
    </PageLayout.Container>
  )
}