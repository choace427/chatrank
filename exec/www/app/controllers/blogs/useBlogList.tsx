import type { Database } from '@chatrank/db'
import { createContext, useContext } from 'react'

type BlogItem = Awaited<ReturnType<Database['blogs']['list']>>[number]
export type BlogList = Pick<BlogItem, 'id' | 'title' | 'created' | 'format' | 'authorId' | 'slug' | 'bannerImageUri' | 'summary' | 'categories'>[]

const BlogListContext = createContext<BlogList>([])

export const loadBlogList = async (db: Database, showUnpublished?: boolean) => {
  const blogs = (await db.blogs.list({ showUnpublished, format: 'blog' })).map(blog => ({
    id: blog.id,
    title: blog.title,
    format: blog.format,
    slug: blog.slug,
    created: blog.created,
    authorId: blog.authorId,
    summary: blog.summary,
    categories: blog.categories,
    bannerImageUri: blog.bannerImageUri,
  }))
  return blogs
}

export const loadGuideList = async (db: Database, showUnpublished?: boolean) => {
  const guides = (await db.blogs.list({ showUnpublished, format: 'guide' })).map(guide => ({
    id: guide.id,
    title: guide.title,
    format: guide.format,
    slug: guide.slug,
    created: guide.created,
    authorId: guide.authorId,
    summary: guide.summary,
    categories: guide.categories,
    bannerImageUri: guide.bannerImageUri,
  }))
  return guides
}

export const loadGuideListByCategory = async(db: Database, category: string) => {
  try {
    const guides = (await db.blogs.loadByCategory(category, 'guide')).map(guide => ({
      id: guide.id,
      title: guide.title,
      format: guide.format,
      slug: guide.slug,
      created: guide.created,
      authorId: guide.authorId,
      summary: guide.summary,
      categories: guide.categories,
      bannerImageUri: guide.bannerImageUri,
    }))
    return guides
    
  } catch (error) {
    throw new Response('Not Found', {status: 404, statusText: `We couldn't find "${category}"`})
  }
}

export const useBlogList = () => {
  const context = useContext(BlogListContext)
  return context
}

type BlogListProviderProps = {
  children: React.ReactNode
  blogs: BlogList
}

export const BlogListProvider = (props: BlogListProviderProps) => {
  const { children, blogs } = props
  return (
    <BlogListContext.Provider value={blogs}>
      {children}
    </BlogListContext.Provider>
  )
}
