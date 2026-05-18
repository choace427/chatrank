import type { MetaFunction, ActionFunctionArgs } from '@remix-run/cloudflare';
import { redirect, Outlet } from '@remix-run/react';
import { buildMeta } from '~/util/buildMeta';
import { loadServerContext } from '@chatrank/api';

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "Admin • Organizations",
  });
};

export const action = async ({ context, request }: ActionFunctionArgs) => {
  const ctx = await loadServerContext(context, request)
  
  if (request.method === 'POST') {
    const newOrg = await ctx.services.db.organizations.create({
      name: 'New Organization',
    })
    
    return redirect(`/admin/organizations/${newOrg.id}`)
  }
  
  return null
}

export default function Index() {
  return (
    <Outlet />
  );
}
