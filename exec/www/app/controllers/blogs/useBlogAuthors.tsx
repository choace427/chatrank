import type { Database } from '@chatrank/db'
import { createContext, useContext } from 'react'

type BlogAuthorItem = Awaited<ReturnType<Database['blogAuthors']['list']>>[number]
export type BlogAuthorList = Pick<BlogAuthorItem, 'id' | 'name' | 'imageUri' | 'description' | 'created'>[]

const BlogAuthorListContext = createContext<BlogAuthorList>([])

export const loadBlogAuthors = async (db: Database) => {
  const authors = (await db.blogAuthors.list()).map(author => ({
    id: author.id,
    name: author.name,
    imageUri: author.imageUri,
    description: author.description,
    created: author.created
  }))
  return authors
}

export const useBlogAuthors = () => {
  const context = useContext(BlogAuthorListContext)
  return context
}

type BlogAuthorListProviderProps = {
  children: React.ReactNode
  authors: BlogAuthorList
}

export const BlogAuthorListProvider = (props: BlogAuthorListProviderProps) => {
  const { children, authors } = props
  return (
    <BlogAuthorListContext.Provider value={authors}>
      {children}
    </BlogAuthorListContext.Provider>
  )
}
