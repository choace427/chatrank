import type { MetaFunction, LoaderFunctionArgs } from '@remix-run/cloudflare';
import { useLoaderData } from '@remix-run/react';
import { BlogAuthorListSection } from '~/pages/admin/blog-authors/BlogAuthorList'
import { buildMeta } from '~/util/buildMeta';
import { loadServerContext } from '@chatrank/api';
import { loadBlogAuthors, BlogAuthorListProvider } from '~/controllers/blogs/useBlogAuthors'

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "Admin • Blog Authors",
  });
};

export const loader = async ({ context, request }: LoaderFunctionArgs) => {
  const ctx = await loadServerContext(context, request)  
  const authors = await loadBlogAuthors(ctx.services.readDb)
  return {
    authors
  }
}

export default function Index() {
  const data = useLoaderData<typeof loader>()
  return (
    <BlogAuthorListProvider authors={data.authors}>
      <BlogAuthorListSection />
    </BlogAuthorListProvider>
  );
}
