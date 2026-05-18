import type { MetaFunction, LoaderFunctionArgs } from '@remix-run/cloudflare';
import { useLoaderData } from '@remix-run/react';
import { loadServerContext } from '@chatrank/api';
import { loadBlogAuthors } from '~/controllers/blogs/useBlogAuthors'
import { buildMeta } from '~/util/buildMeta';
import { BlogPost as BlogPostView } from '~/pages/blog/BlogPost'

export const meta: MetaFunction<typeof loader> = ({ data }) => {
  if (!data?.blog) {
    return buildMeta({
      title: "Blog Post Not Found",
    })
  }

  const categories = data.blog.categories ?? []
  const section = categories[0]
  return buildMeta({
    title: data.blog.title ?? "Untitled Blog Post",
    description: data.blog.summary ?? data.blog.content?.slice(0, 160) ?? undefined,
    canonical: `https://chatrank.ai/blog/${encodeURIComponent(data.blog.slug)}`,
    ogTitle: data.blog.title ?? "Untitled Blog Post",
    ogImage: data.blog.bannerImageUri ?? undefined,
    ogType: 'article',
    ogTags: [
      ...(section ? [{ name: "article:section", content: section }] : []),
      { name: "article:tag", content: categories.join(",") },
      { name: "article:author", content: data.author?.name ?? "" }
    ],
  });
};

export const loader = async ({ context, params, request }: LoaderFunctionArgs) => {
  const ctx = await loadServerContext(context, request)
  
  try {
    const [blog, authors] = await Promise.all([
      ctx.services.readDb.blogs.loadBySlug(params.slug!, 'blog'),
      loadBlogAuthors(ctx.services.readDb),
    ])
    const author = authors.find(a => a.id === blog.authorId)
    
    return { blog, author }
  } catch (error) {
    throw new Response('Blog post not found', { status: 404 })
  }
}

export default function BlogPost() {
  const { blog, author } = useLoaderData<typeof loader>()
  
  return (
    <BlogPostView blog={blog} author={author} format="blog" />
  )
}
