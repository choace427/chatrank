import type { MetaFunction } from '@remix-run/cloudflare';
import { buildMeta } from '~/util/buildMeta';
import { CreateJob, loader, action } from '~/pages/admin/jobs/create-job/CreateJob'

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "Admin • Jobs",
  });
};

export { loader, action }

export default function Index() {
  return (
    <CreateJob />
  )
}
