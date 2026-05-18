import { useLoaderData } from '@remix-run/react';
import { redirect } from '@remix-run/cloudflare';
import type { LoaderFunctionArgs, ActionFunctionArgs } from '@remix-run/cloudflare';
import { loadServerContext } from '@chatrank/api';
import { OrganizationEditor } from '~/pages/admin/organizations/OrganizationEditor';

export const loader = async ({ context, params, request }: LoaderFunctionArgs) => {
  const ctx = await loadServerContext(context, request);
  const organization = await ctx.services.readDb.organizations.getById(params.organizationId!);
  if (!organization) {
    throw new Response('Not Found', { status: 404 });
  }
  const users = await ctx.services.readDb.users.getByOrganization(organization.id)
  const brands = await ctx.services.readDb.brands.list({ organizationIds: [organization.id] })
  const snapshotDates = await ctx.services.readDb.analytics.rankResults.listSnapshotDateForOrganization({ organizationId: organization.id })
  const organizationEntitlements = await ctx.services.db.organizationEntitlements.loadForOrganizationOrUpsert(organization.id)
  return { organization, users, brands, snapshotDates, organizationEntitlements };
};

export const action = async ({ context, params, request }: ActionFunctionArgs) => {
  const ctx = await loadServerContext(context, request);
  const formData = await request.formData();

  if (request.method === 'POST') {

    const validateStripeId = (id: any) => {
      if (id && typeof id === 'string' && id !== '--none--' && id.length > 0) {
        return id
      }
      return null
    }

    const stripeCustomerId = validateStripeId(formData.get('stripeCustomerId'))
    const autoSyncBillingStatus = stripeCustomerId !== null && formData.get('autoSyncBillingStatus') === 'on'
    const isPlanPaymentActive = formData.get('isPlanPaymentActive') === 'on'
    const plan = formData.get('plan') as string


    await ctx.services.db.organizations.update(params.organizationId!, {
      name: formData.get('name') as string,
      stripeCustomerId,
      autoSyncBillingStatus,
      ...(autoSyncBillingStatus ? {} : {
        isPlanPaymentActive,
        plan,
      }),
    });

    if (!autoSyncBillingStatus) {
      await ctx.services.db.organizationEntitlements.upsert({
        organizationId: params.organizationId!,
        rankingPipelineUpdateFrequency: (formData.get('rankingDataRefresh') as string) ?? 'never',
      });
    }

    return redirect('/admin/organizations');
  }

  return null;
};

export default function OrganizationPage() {
  const { organization, users, brands, snapshotDates, organizationEntitlements } = useLoaderData<typeof loader>();

  return (
    <OrganizationEditor
      organization={organization}
      users={users}
      brands={brands}
      snapshotsAvailable={snapshotDates}
      organizationEntitlements={organizationEntitlements}
    />
  );
};
