import { Database } from "@chatrank/db"
import React, { createContext, useContext } from "react"

type Articles = { title: string, slug: string }[]

export type BlogCategories = {
  category: string
  count: number
  exampleArticleIds: string[]
  exampleArticles: Articles
}[]

const BlogCategoriesContext  = createContext<BlogCategories>([])

export const loadListArticlesByTopCategories = async(db: Database, showUnpublished?: boolean) => {
  const topCategories = ((await db.blogs.listArticlesByTopCategories({showUnpublished, format: 'guide'})).map(topCategory => ({
    category: topCategory.category,
    count: topCategory.count,
    exampleArticleIds: topCategory.exampleArticleIds ?? [],
    exampleArticles: topCategory.exampleArticles ?? []
  })))
  return topCategories
}

export const useBlogCategories = () => {
  const context = useContext(BlogCategoriesContext)
  return context ?? []
}

type BlogCategoriesProviderProps = {
  children: React.ReactNode
  categories: BlogCategories
}

export const BlogCategoriesProvider = (props: BlogCategoriesProviderProps) => {
  const { children, categories } = props

  return (
    <BlogCategoriesContext.Provider value={categories}>
      {children}
    </BlogCategoriesContext.Provider>
  )
}