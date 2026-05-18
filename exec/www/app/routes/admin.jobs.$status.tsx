import type { MetaFunction, LoaderFunctionArgs } from '@remix-run/cloudflare';
import { Await, useLoaderData, Link } from '@remix-run/react';
import { buildMeta } from '~/util/buildMeta';
import { loadServerContext } from '@chatrank/api';
import { formatAgo } from '@chatrank/util';
import { Suspense } from 'react';
import { HealthBar } from '@chatrank/ui-kit';

const statuses = ['pending', 'running', 'completed', 'failed'] as const
type Status = typeof statuses[number]
export const meta: MetaFunction = (data) => {
  return buildMeta({
    title: "Admin • Jobs",
  });
};

export const loader = async ({ request, params, context }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const ctx = await loadServerContext(context, request)
  const status = params.status;
  if (!status || !statuses.includes(status as Status)) {
    throw new Response('Not Found', { status: 404 });
  }

  return {
    status,
    jobs: await ctx.services.readDb.infra.jobTasks.listJobRunsByStatus([status]),
    statuses: await ctx.services.readDb.infra.jobTasks.listAllStatuses(),
  };
};


export default function JobsByStatus() {
  const { status, jobs, statuses } = useLoaderData<typeof loader>();
  
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Jobs - {status}</h1>
      <div className="flex flex-wrap gap-2">
        {statuses.map((status) => (
          <Link to={`/admin/jobs/${status}`} key={status} className="border border-gray-300 px-2 py-1 rounded-md hover:bg-gray-100">
            {status}
          </Link>
        ))}
      </div>
      <Suspense fallback={<div>Loading jobs...</div>}>
        <Await resolve={jobs}>
          {(resolvedJobs) => (
            <table className="min-w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border p-2">Name</th>
                  <th className="border p-2">Job Type</th>
                  <th className="border p-2">Triggered By</th>
                  <th className="border p-2">Status</th>
                  <th className="border p-2">Progress</th>
                  <th className="border p-2">Created At</th>
                  <th className="border p-2">Updated At</th>
                </tr>
              </thead>
              <tbody>
                {resolvedJobs.map((job) => (
                  <tr key={job.id}>
                    <td className="border p-2">
                      <Link to={`/admin/job-runs/${job.id}`} className='text-blue-500 hover:text-blue-700'>
                        {job.name}
                      </Link>
                    </td>
                    <td className="border p-2">{job.jobType}</td>
                    <td className="border p-2">{job.triggeredBy}</td>
                    <td className="border p-2">
                      {Object.entries(job.counts).map(([status, count]) => (
                        <div key={status}>{status}: {count}</div>
                      ))}
                    </td>
                    <td className="border p-2">
                      <HealthBar value={job.progress} />
                    </td>
                    <td className="border p-2">{formatAgo(job.started)}</td>
                    <td className="border p-2">{formatAgo(job.lastUpdated)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Await>
      </Suspense>
    </div>
  );
}
