import { styled } from "@chatrank/styled";
import { SearchInput } from "~/components/search-input/SearchInput";
import { useBlogCategories } from "~/controllers/blogs/useBlogCategories";
import { Heading, Link } from "~/rocket-pack";
import { Link as RemixLink } from '@remix-run/react'

const HeaderSection = styled.div('flex flex-col gap-4 items-center mb-32 relative')
const Subtitle = styled.p('text-xl text-gray-600 max-w-2xl mx-auto mb-10')

const CategoriesGrid = styled.div('grid grid-cols-3 gap-5')
const CategoryCard = styled.div('rounded-2xl bg-white p-6 flex flex-col justify-between')
const ArticleTitles = styled.div('flex flex-col gap-2 mt-5 mb-[3.5rem] text-gray-500')
const ArticleLink = styled(RemixLink)('hover:underline')

export const GuidesCategories = () => {
  const categories = useBlogCategories()

  return <>
    <HeaderSection>
      <Heading size='4xl' weight='bold' level={1}>Need some help?</Heading>
      <Subtitle>
        Search our knowledge base to answer your question
      </Subtitle>
      <SearchInput placeholder="Let us know how we can help"/>
    </HeaderSection>

    <CategoriesGrid>
      {categories.map(category => {
        const examples = category.exampleArticles ?? []
        return (
          <CategoryCard key={category.category}>
            <div>
              <Heading size="md" weight="semibold" level={2}>{category.category}</Heading>
              <ArticleTitles>
                {examples.map((article, index) => (
                  <ArticleLink to={`/guides/${article.slug}`} key={index}>{article.title}</ArticleLink>
                ))}
              </ArticleTitles>
            </div>
            <Link navArrow to={`?category=${category.category}`}>View all</Link>
          </CategoryCard>
        )
      })}
    </CategoriesGrid>
  </>
}

