import { redirect } from '@remix-run/cloudflare';
import type { ActionFunctionArgs } from '@remix-run/cloudflare';
import { loadServerContext } from '@chatrank/api';

export const action = async ({ context, params, request }: ActionFunctionArgs) => {
  const ctx = await loadServerContext(context, request);
  const formData = await request.formData();

  if (request.method === 'POST') {
    const currentSnapshotDate = formData.get('currentSnapshotDate') as string;
    if (!currentSnapshotDate) {
      throw new Error('currentSnapshotDate is required');
    }
    await ctx.services.db.brands.update(params.brandId!, {
      currentSnapshotDate,
    });
    await ctx.services.webappCache.reloadBrand(params.brandId!)

    return redirect(`/admin/organizations/${params.organizationId}`);
  }

  return null;
};
