import { Database } from "@chatrank/db";
import { AbstractAI } from "@chatrank/prompts";
import { createContext, useContext } from "react";
import { BlogList } from "./useBlogList";

const BlogSearchContext = createContext<BlogList>([])

export const loadSearchResults = async(query: string, gpt: AbstractAI, db: Database) => {
  const embeddings = await gpt.getEmbeddings([query])
  const [, queryEmbedding] = embeddings.results[0]
  const guides = (await db.blogs.findSimilarContent(queryEmbedding!, {
    format: 'guide',
    showUnpublished: false,
  })).map(guide => ({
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

export const useBlogSearch = () => {
  const context = useContext(BlogSearchContext)
  return context
}

type BlogSearchProviderProps = {
  guides: BlogList
  children: React.ReactNode
}

export const BlogSearchProvider = (props: BlogSearchProviderProps) => {
  const {children, guides} = props

  return (
    <BlogSearchContext.Provider value={guides}>
      {children}
    </BlogSearchContext.Provider>
  )
}

