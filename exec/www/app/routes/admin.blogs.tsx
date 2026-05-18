import type { MetaFunction, ActionFunctionArgs } from '@remix-run/cloudflare';
import { redirect, Outlet } from '@remix-run/react';
import { buildMeta } from '~/util/buildMeta';
import { loadServerContext } from '@chatrank/api';

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "Admin • Blogs",
  });
};

export const action = async ({ context, request }: ActionFunctionArgs) => {
  const ctx = await loadServerContext(context, request)
  
  if (request.method === 'POST') {
    const newBlog = await ctx.services.db.blogs.createEmpty()
    
    return redirect(`/admin/blogs/${newBlog.id}`)
  }
  
  return null
}

export default function Index() {
  return (
    <Outlet />
  );
}
