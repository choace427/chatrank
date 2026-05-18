// sitemap: lastmod=2025-06-11T09:07:08+01:00 changefreq=monthly priority=1.0

import type { MetaFunction, LoaderFunctionArgs } from '@remix-run/cloudflare';
import { useLoaderData } from '@remix-run/react';
import { BlogsListPage } from '~/pages/blog/BlogsList'
import { buildMeta } from '~/util/buildMeta';
import { loadServerContext } from '@chatrank/api';
import { loadBlogList, BlogListProvider } from '~/controllers/blogs/useBlogList'
import { BlogAuthorListProvider, loadBlogAuthors } from '~/controllers/blogs/useBlogAuthors'

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "ChatRank Blog - Exploring the intersection of AI, brand visibility, and the future of search",
    ogTitle: "ChatRank Blog | Get your brand ranked by AI",
    description: "Tools to help you get your product ranked by AI tools",
    canonical: "https://chatrank.ai/blog"
  });
};


export const loader = async ({ context, request }: LoaderFunctionArgs) => {
  const ctx = await loadServerContext(context, request)
  const blogs = await loadBlogList(ctx.services.readDb)
  const authors = await loadBlogAuthors(ctx.services.readDb)
  
  return { blogs, authors }
}

export default function Index() {
  const data = useLoaderData<typeof loader>()
  return (
    <BlogListProvider blogs={data.blogs}>
      <BlogAuthorListProvider authors={data.authors}>
        <BlogsListPage />
      </BlogAuthorListProvider>
    </BlogListProvider>
  );
}
