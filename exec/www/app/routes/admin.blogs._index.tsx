import type { MetaFunction, LoaderFunctionArgs, ActionFunctionArgs } from '@remix-run/cloudflare';
import { useLoaderData } from '@remix-run/react';
import { BlogListSection } from '~/pages/admin/blogs/BlogList'
import { buildMeta } from '~/util/buildMeta';
import { loadServerContext } from '@chatrank/api';
import { loadBlogList, loadGuideList, BlogListProvider } from '~/controllers/blogs/useBlogList'
import { BlogAuthorListProvider, loadBlogAuthors } from '~/controllers/blogs/useBlogAuthors';

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "Admin • Blogs",
  });
};

export const loader = async (args: LoaderFunctionArgs) => {
  const ctx = await loadServerContext(args.context, args.request)  
  const blogs = await loadBlogList(ctx.services.readDb, true)
  const guides = await loadGuideList(ctx.services.readDb, true)
  return {
    blogs: [...blogs, ...guides],
    authors: await loadBlogAuthors(ctx.services.readDb)
  }
}

export default function Index() {
  const data = useLoaderData<typeof loader>()
  return (
    <BlogListProvider blogs={data.blogs}>
      <BlogAuthorListProvider authors={data.authors}>
        <BlogListSection />
      </BlogAuthorListProvider>
    </BlogListProvider>
  );
}
