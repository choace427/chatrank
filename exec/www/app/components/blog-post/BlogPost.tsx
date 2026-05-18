import React, { useMemo, SVGProps } from 'react'
import { Book, Copy, Linkedin, Threads } from 'iconoir-react'
import { styled } from '@chatrank/styled'
import { Markdown } from '@chatrank/rich-text'
import type { SelectBlog } from '@chatrank/db'
import { calculateReadingTime } from '~/util/calculateReadingTime'
import type { BlogAuthorList } from '~/controllers/blogs/useBlogAuthors'
import { Link, useLocation } from '@remix-run/react'
import { Heading } from '~/rocket-pack'
import { Testimonials } from '../testimonials/Testimonials'

const Container = styled.article('max-w-3xl mx-auto py-8')
const Title = styled(Heading)('text-6xl max-md:text-4xl')
const Subtitle = styled.p('text-xl mb-4')
const Metadata = styled.div('text-gray-500 flex flex-row items-center gap-4')
const MetadataItem = styled.div('flex gap-1 items-center text-sm')
const Content = styled.div('prose max-w-none')
const JumboImage = styled.img('w-full object-cover rounded-xl mb-2 max-md:mb-4')
const HeadingSection = styled.div<{ inlineRender: boolean, format: 'blog' | 'guide' }>((props) => ({
  'grid-cols-1 place-items-center lg:pt-12 md:md:mt-8 mb-4 lg:grid gap-6': true,
  'lg:-mx-12 xl:-mx-24': !props.inlineRender && props.format === 'blog',
  
}), ['inlineRender', 'format'])
const HeadingText = styled.div('max-lg:mb-12 max-w-[768px] text-center flex items-center flex-col gap-5')
const BlogLink = styled(Link)('font-normal bg-orange-50 rounded-full w-fit px-3 text-center text-orange-500 hover:opacity-80 transition-all duration-300 ease-in-out')
const ReadTimeIcon = styled(Book)('w-3 h-3')
const AuthorSection = styled.div('flex flex items-center justify-center gap-3')
const AuthorContainer = styled.div('flex justify-between max-w-[768px] w-full')
const AuthorDetails = styled.div('flex flex-col justify-center')
const Avatar = styled.img('w-12 h-12 rounded-sm object-cover ')
const AvatarPlaceholder = styled.div('text-orange-700 bg-orange-200 text-lg font-bold w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center')
const ImageWrapper = styled.div('rounded-sm overflow-hidden flex items-center justify-center')
const Name = styled.div('text-md font-semibold')
const LinksSection = styled.div('flex gap-2 max-md:hidden')
const SocialLink = styled(Link)('rounded-lg cursor-pointer hover:bg-gray-100 transition-all border border-gray-300 text-gray-500 p-2 w-fit h-fit flex items-center justify-center gap-2')
const SocialLinkText = styled.div('text-sm')
const CopyButton = styled.button('rounded-lg cursor-pointer hover:bg-gray-100 transition-all border border-gray-300 text-gray-500 p-2 w-fit h-fit flex items-center justify-center gap-2')

const CategoryPill = styled.div('bg-gray-200 text-gray-600 px-2 py-1 rounded-sm text-xs')

const formatNamePlaceholder = (name?: string | null) => {
  return name
    ?.split(' ')
    .map((word) => word[0])
    .join('') ?? ''
}

type AuthorSocialLinks = {
  icon: (props: SVGProps<SVGSVGElement>) => React.ReactNode
  text?: string
  link?: string
  isCopy?: boolean
}[]

export interface BlogPostProps {
  format: 'blog' | 'guide'
  blog: SelectBlog
  author: BlogAuthorList[number] | undefined
  inlineRender?: boolean
}

export const BlogPost = ({ format, blog, author, inlineRender }: BlogPostProps) => {
  const location = useLocation()
  const content = blog.content ?? ''
  const dateString = useMemo(() => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(blog.created ?? 0));
  }, [blog.created])
  const readingTime = useMemo(() => {
    return calculateReadingTime(content)
  }, [content])
  const categories = useMemo(() => {
    return blog.categories?.map(category => category.trim())
      .filter(category => category.length > 0) ?? []
  }, [blog.categories])

  const handleCopyLink = async () => { 
    try {
      await navigator.clipboard.writeText(`https://chatrank.ai${location.pathname}`)
    } catch (error) {
      throw new Error('Failed to copy link')
    }
  }
  
  const generateThreadsLink = () => {
    const url = `https://chatrank.ai${location.pathname}`
    const text = `${blog.title} - ${url}`
    return `https://threads.net/intent/post?text=${encodeURIComponent(text)}`
  }

  const authorSocialLinks: AuthorSocialLinks = [
    {
      icon: (props: SVGProps<SVGSVGElement>) => <Copy {...props}/>,
      text: 'Copy Link',
      isCopy: true
    },
    {
      icon: (props: SVGProps<SVGSVGElement>) => <Threads  {...props}/>,
      link: generateThreadsLink()
    },
    {
      icon: (props: SVGProps<SVGSVGElement>) => <Linkedin  {...props}/>,
      link: `https://www.linkedin.com/sharing/share-offsite/?url=https://chatrank.ai${location.pathname}`
    }
  ] 

  return (
    <Container>
      <HeadingSection inlineRender={!!inlineRender} format={format}>
        <HeadingText>
          <BlogLink to={format === 'blog' ? '/blog' : '/guides'}>{format === 'blog' ? 'Blog' : 'Guides'}</BlogLink>
          <Title level={1} weight='normal'>
            {blog.title}
          </Title>
          
          <Subtitle>
            {blog.summary}
          </Subtitle>
        </HeadingText>
        {format === 'blog' && <JumboImage src={blog.bannerImageUri ?? ''} />}
        <AuthorContainer>
          <AuthorSection>
            <ImageWrapper>
              {author?.imageUri && <Avatar src={author?.imageUri} />}
              {!author?.imageUri && <AvatarPlaceholder>{formatNamePlaceholder(author?.name)}</AvatarPlaceholder>}
            </ImageWrapper>
            <AuthorDetails>
              <Name>{author?.name ?? 'Unknown Author'}</Name>
              <Metadata>
                <MetadataItem>
                  {dateString}
                </MetadataItem>
                <MetadataItem>
                  <ReadTimeIcon />
                  {`${Math.max(readingTime.minutes, 2)} min read`}
                </MetadataItem>
              </Metadata>
              <MetadataItem>
                {categories.map(category => (
                  <CategoryPill key={category}>
                    {category}
                  </CategoryPill>
                ))}
              </MetadataItem>
            </AuthorDetails>
          </AuthorSection>
          <LinksSection>
            {authorSocialLinks.map((link, index) => (
              link.isCopy ? (
                <CopyButton key={index} onClick={handleCopyLink}>
                  <link.icon height={18} width={18}/>
                  {link.text && <SocialLinkText>{link.text}</SocialLinkText>}
                </CopyButton>
              ) : (
                <SocialLink key={index} to={`${link.link}`}>
                  <link.icon height={18} width={18}/>
                  {link.text && <SocialLinkText>{link.text}</SocialLinkText>}
                </SocialLink>
              )
            ))}
          </LinksSection>
        </AuthorContainer>
      </HeadingSection>

      <Content>
        <Markdown content={content} />
      </Content>

      <Testimonials />
    </Container>
  )
}