import type { Database, SelectBlog } from '@chatrank/db'
import { createContext, useContext } from 'react'

type BlogItem = Awaited<ReturnType<Database['blogs']['list']>>[number]
export type BlogList = Pick<BlogItem, 'id' | 'title' | 'created' | 'summary'>[]

const BlogListContext = createContext<BlogList>([])

export const loadBlogList = async (db: Database) => {
  const blogs = (await db.blogs.list()).map(blog => ({
    id: blog.id,
    title: blog.title,
    created: blog.created,
    summary: blog.summary,
  }))
  return blogs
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

const BlogContext = createContext<SelectBlog | null>(null)

export const loadBlog = async (db: Database, id: string) => {
  return await db.blogs.load(id)
}

interface BlogProviderProps {
  blog: SelectBlog
  children: React.ReactNode
}

export const BlogProvider = ({ blog, children }: BlogProviderProps) => {
  return (
    <BlogContext.Provider value={blog}>
      {children}
    </BlogContext.Provider>
  )
}

export const useBlog = () => {
  const blog = useContext(BlogContext)
  if (!blog) {
    throw new Error('useBlog must be used within a BlogProvider')
  }
  return blog
}
