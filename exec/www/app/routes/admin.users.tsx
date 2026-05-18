import type { MetaFunction, ActionFunctionArgs } from '@remix-run/cloudflare';
import { redirect, Outlet } from '@remix-run/react';
import { buildMeta } from '~/util/buildMeta';
import { loadServerContext } from '@chatrank/api';

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "Admin • Users",
  });
};

export const action = async ({ context, request }: ActionFunctionArgs) => {
  const ctx = await loadServerContext(context, request)
  
  if (request.method === 'POST') {
    const newUser = await ctx.services.db.users.create({
      name: 'New User',
      email: 'new@example.com',
    })
    
    return redirect(`/admin/users/${newUser.id}`)
  }
  
  return null
}

export default function Index() {
  return (
    <Outlet />
  );
}
