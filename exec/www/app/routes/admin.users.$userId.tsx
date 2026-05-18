import { useLoaderData } from '@remix-run/react';
import { redirect } from '@remix-run/cloudflare';
import type { LoaderFunctionArgs, ActionFunctionArgs } from '@remix-run/cloudflare';
import { loadServerContext } from '@chatrank/api';
import { UserEditor } from '~/pages/admin/users/UserEditor';

export const loader = async ({ context, params, request }: LoaderFunctionArgs) => {
  const ctx = await loadServerContext(context, request);
  const user = await ctx.services.readDb.users.getById(params.userId!);
  const organizations = await ctx.services.readDb.organizations.list()
  if (!user) {
    throw new Response('Not Found', { status: 404 });
  }
  return { user, organizations };
};

export const action = async ({ context, params, request }: ActionFunctionArgs) => {
  const ctx = await loadServerContext(context, request);
  const formData = await request.formData();

  if (request.method === 'POST') {    
    await ctx.services.db.users.update(params.userId!, {
      name: formData.get('name') as string,
      avatarUrl: formData.get('avatarUrl')?.toString() || null,
      role: formData.get('role') as string,
      memberships: JSON.parse(formData.get('memberships') as string),
    });

    return redirect('/admin/users');
  }

  return null;
};

export default function UserPage() {
  const { user, organizations } = useLoaderData<typeof loader>();

  return (
    <UserEditor user={user} organizations={organizations} />
  );
};
