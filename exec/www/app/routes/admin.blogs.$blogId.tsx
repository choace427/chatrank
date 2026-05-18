import type { MetaFunction, LoaderFunctionArgs, ActionFunctionArgs } from '@remix-run/cloudflare';
import { useLoaderData, redirect } from '@remix-run/react';
import { loadServerContext } from '@chatrank/api';
import { BlogEditPage } from '~/pages/admin/blogs/BlogEditPage'
import { loadBlog, BlogProvider } from '~/controllers/blogs/useBlog'
import { loadBlogAuthors, BlogAuthorListProvider } from '~/controllers/blogs/useBlogAuthors'
import { buildMeta } from '~/util/buildMeta';

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "Admin • Blog",
  });
};

export const loader = async ({ context, params, request }: LoaderFunctionArgs) => {
  const ctx = await loadServerContext(context, request)
  const blog = await loadBlog(ctx.services.readDb, params.blogId!)
  const authors = await loadBlogAuthors(ctx.services.readDb)
  return { blog, authors }
}

export const action = async ({ context, params, request }: ActionFunctionArgs) => {
  const ctx = await loadServerContext(context, request)
  const formData = await request.formData()
  
  if (request.method === 'POST') {
    const title = formData.get('title')?.toString() || ''
    const content = formData.get('content')?.toString()
    const slug = formData.get('slug')?.toString()
    const authorId = formData.get('author')?.toString()
    const categories = formData.get('categories')?.toString()?.split(',').map(c => c.trim()).filter(Boolean) ?? []
    const bannerImageUri = formData.get('bannerImageUri')?.toString()
    const status = formData.get('status')?.toString()
    const summary = formData.get('summary')?.toString()
    const format = formData.get('format')?.toString() || 'blog'
    const embeddingResult = await ctx.services.gptGeneralLow.getEmbeddings([`# ${title}\n\n${content}`])
    const [contentEmbedding] = embeddingResult.results

    await ctx.services.db.blogs.update(params.blogId!, {
      title,
      content,
      slug,
      summary,
      format,
      authorId,
      categories,
      bannerImageUri,
      status,
      contentEmbedding: contentEmbedding[1],
    })

    return redirect(`/admin/blogs/`)
  }
  
  return null
}

export default function BlogEdit() {
  const { blog, authors } = useLoaderData<typeof loader>()
  return (
    <BlogProvider blog={blog}>
      <BlogAuthorListProvider authors={authors}>
        <BlogEditPage />
      </BlogAuthorListProvider>
    </BlogProvider>
  )
}
