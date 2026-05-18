import { useMemo } from 'react'
import { styled } from '@chatrank/styled'
import { useBlogList } from '~/controllers/blogs/useBlogList'
import { useBlogAuthors } from '~/controllers/blogs/useBlogAuthors'
import { Link } from '@remix-run/react'
import { Header } from '~/components/header/Header'
import { ScrollSection } from '~/components/legacy-marketing-site/scroll-section/ScrollSection'
import { Heading } from '~/rocket-pack'

const Container = styled.div('max-w-[1400px] mx-auto px-6 py-32 relative')
const HeaderSection = styled.div('flex flex-col gap-4 items-center mb-32 relative')
const Subtitle = styled.p('text-xl text-gray-600 max-w-2xl mx-auto')

const FeaturedPost = styled.div('mb-40 relative')
const FeaturedCard = styled(Link)('group relative grid lg:grid-cols-[0.8fr_1.2fr] gap-6')
const FeaturedImage = styled.div('relative aspect-[5/3] overflow-hidden bg-gray-100 rounded-lg')
const FeaturedImageOverlay = styled.div('absolute inset-0 bg-gradient-to-r from-black/10 to-transparent group-hover:from-black/20 transition-all duration-500')
const FeaturedContent = styled.div('flex flex-col justify-start relative')
const FeaturedIndex = styled.div('absolute -left-12 top-0 text-[12rem] font-bold text-gray-100 leading-none -z-10')
const FeaturedMeta = styled.div('flex flex-col gap-2 mt-4')
const DateLine = styled.div('text-sm text-gray-500')
const AuthorLine = styled.div('flex items-center gap-3')
const AuthorAvatar = styled.img('w-6 h-6 rounded-full object-cover')
const AuthorName = styled.span('text-sm font-medium text-gray-700')

const BlogGrid = styled.div('grid grid-cols-1 lg:grid-cols-12 gap-12 relative')
const BlogCard = styled(Link)('group relative lg:col-span-4 flex flex-col')
const BlogImage = styled.div('relative aspect-[16/9] overflow-hidden bg-gray-100 mb-4 transform transition-transform duration-500 group-hover:translate-y-[-4px] rounded-lg')
const BlogImageOverlay = styled.div('absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500')
const BlogContent = styled.div('relative')
const BlogMeta = styled.div('flex flex-col gap-2 mt-4')
const BlogDateLine = styled.div('text-sm text-gray-500')
const BlogAuthorLine = styled.div('flex items-center gap-3')
const BlogAuthorAvatar = styled.img('w-6 h-6 rounded-full object-cover')
const BlogAuthorName = styled.span('text-sm font-medium text-gray-700')

const StyledImage = styled.img('absolute inset-0 w-full h-full object-cover')
const Tag = styled.div('inline bg-gradient-to-r from-orange-500 to-orange-600 px-4 py-1 text-sm font-medium text-white mb-4 rounded-full')
const TagWrapper = styled.div('mb-4')

export const BlogsListPage = () => {
  const blogs = useBlogList()
  const authors = useBlogAuthors()

  const [firstPost, ...cleanBlogs] = useMemo(() => {
    return blogs.map(blog => ({
      ...blog,
      author: authors.find(a => a.id === blog.authorId),
      preview: blog.summary,
    }))
  }, [blogs, authors])

  const formatDate = (date: number) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const formatLink = (slug: string) => {
    return `/blog/${slug}`
  }

  return (
    <>
      <Header />
      <ScrollSection className="mt-16">
        <Container>
          <HeaderSection>
            <Heading level={1} size='5xl'>
              Insights & Stories
            </Heading>
            <Subtitle>
              Exploring the intersection of AI, brand visibility, and the future of search
            </Subtitle>
          </HeaderSection>

          <FeaturedPost>
            <FeaturedCard to={formatLink(firstPost.slug)}>
              <FeaturedImage>
                <StyledImage src={firstPost.bannerImageUri ?? ''} alt={firstPost.title} />
                <FeaturedImageOverlay />
              </FeaturedImage>
              <FeaturedContent>
                <FeaturedIndex>01</FeaturedIndex>
                <TagWrapper>
                  <Tag>Featured Story</Tag>
                </TagWrapper>
                <Heading level={2} size='2xl'>{firstPost.title}</Heading>
                <FeaturedMeta>
                  <AuthorLine>
                    <AuthorAvatar 
                      src={firstPost.author?.imageUri ?? 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp'} 
                      alt={firstPost.author?.name ?? 'Unknown Author'} 
                    />
                    <AuthorName>{firstPost.author?.name ?? 'Unknown Author'}</AuthorName>
                    <DateLine>{formatDate(firstPost.created)}</DateLine>
                  </AuthorLine>
                </FeaturedMeta>
              </FeaturedContent>
            </FeaturedCard>
          </FeaturedPost>

          <BlogGrid>
            {cleanBlogs.map((blog, index) => (
              <BlogCard key={blog.id} to={formatLink(blog.slug)}>
                <BlogImage>
                  <StyledImage src={blog.bannerImageUri ?? ''} alt={blog.title} />
                  <BlogImageOverlay />
                </BlogImage>
                <BlogContent>
                  <Heading level={3} size='lg'>{blog.title}</Heading>
                  <BlogMeta>
                    <BlogAuthorLine>
                      <BlogAuthorAvatar 
                        src={blog.author?.imageUri ?? 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp'} 
                        alt={blog.author?.name ?? 'Unknown Author'} 
                      />
                      <BlogAuthorName>{blog.author?.name ?? 'Unknown Author'}</BlogAuthorName>
                      <BlogDateLine>{formatDate(blog.created)}</BlogDateLine>
                    </BlogAuthorLine>
                  </BlogMeta>
                </BlogContent>
              </BlogCard>
            ))}
          </BlogGrid>
        </Container>
      </ScrollSection>
    </>
  )
}