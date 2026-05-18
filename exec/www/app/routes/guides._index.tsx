// sitemap: lastmod=2025-06-11T09:07:08+01:00 changefreq=monthly priority=1.0

import type { MetaFunction, LoaderFunctionArgs } from '@remix-run/cloudflare';
import { useLoaderData } from '@remix-run/react';
import { buildMeta } from '~/util/buildMeta';
import { loadServerContext } from '@chatrank/api';
import { loadGuideList, BlogListProvider, loadGuideListByCategory } from '~/controllers/blogs/useBlogList'
import { BlogAuthorListProvider, loadBlogAuthors } from '~/controllers/blogs/useBlogAuthors'
import { GuidesListPage } from '~/pages/guides/Guides';
import { BlogCategoriesProvider, loadListArticlesByTopCategories } from '~/controllers/blogs/useBlogCategories';
import { BlogSearchProvider, loadSearchResults } from '~/controllers/blogs/useBlogSearch';

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "ChatRank Guides - Get your brand ranked by AI",
    ogTitle: "ChatRank Guides | Get your brand ranked by AI",
    description: "Guides to help you get your product ranked by AI tools",
    canonical: "https://chatrank.ai/guides"
  });
};


export const loader = async ({ context, request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const category = url.searchParams.get("category");
  const query = url.searchParams.get('query')

  const ctx = await loadServerContext(context, request)
  const guides = await loadGuideList(ctx.services.readDb)
  const authors = await loadBlogAuthors(ctx.services.readDb)
  const categories = await loadListArticlesByTopCategories(ctx.services.readDb)
  const searchResults = query ? (await loadSearchResults(query, ctx.services.gptGeneralLow, ctx.services.readDb)) : []
  const guidesByCategory = category ? (await loadGuideListByCategory(ctx.services.readDb, category)) : []
  
  return { guides, authors, guidesByCategory, categories, searchResults }
}

export default function Index() {
  const data = useLoaderData<typeof loader>()
  return (
    <BlogCategoriesProvider categories={data.categories}>
      <BlogListProvider blogs={data.guidesByCategory}>
        <BlogAuthorListProvider authors={data.authors}>
          <BlogSearchProvider guides={data.searchResults}>
            <GuidesListPage />
          </BlogSearchProvider>
        </BlogAuthorListProvider>
      </BlogListProvider>
    </BlogCategoriesProvider>
  );
}
