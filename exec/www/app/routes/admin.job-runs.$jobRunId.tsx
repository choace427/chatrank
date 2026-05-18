import type { MetaFunction, LoaderFunctionArgs, ActionFunctionArgs } from '@remix-run/cloudflare';
import { Await, Form, redirect, useLoaderData, useLocation } from '@remix-run/react';
import { buildMeta } from '~/util/buildMeta';
import { loadServerContext } from '@chatrank/api';
import { HealthBar, Menu, Button, Table, Card } from '@chatrank/ui-kit';
import { Suspense, useMemo, useState } from 'react';
import { getEnv, controllers } from '@chatrank/api';

const formatDate = (date: number) => {
  const now = new Date();
  const dateObj = new Date(date);
  const diffMs = now.getTime() - dateObj.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  
  if (diffMins < 60) {
    return `${diffMins} minutes ago`;
  }

  if (dateObj.toDateString() === now.toDateString()) {
    return dateObj.toLocaleString('en-US', { hour: 'numeric', minute: 'numeric', hour12: true });
  }

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateObj.toDateString() === yesterday.toDateString()) {
    return `Yesterday ${dateObj.toLocaleString('en-US', { hour: 'numeric', minute: 'numeric', hour12: true })}`;
  }

  return dateObj.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '/');
}

const statuses = ['pending', 'running', 'completed', 'failed'] as const
type Status = typeof statuses[number]
export const meta: MetaFunction = (data) => {
  return buildMeta({
    title: "Admin • Jobs",
  });
};

export const action = async ({ request, params, context }: ActionFunctionArgs) => {
  const ctx = await loadServerContext(context, request)
  const env = getEnv(context)
  const { jobRunId } = params;
  console.log('running action for jobRunId', jobRunId)
  if (!jobRunId) {
    throw new Response('Not Found', { status: 404 });
  }

  const { action, jobTaskIds } = await request.json() as { action: string, jobTaskIds: string[] }
  console.log('action', action, 'jobTaskIds', jobTaskIds)
  if (action === 'retry') {
    if (!jobTaskIds) {
      throw new Response('Not Found', { status: 404 });
    }
    console.log('retryJob', jobTaskIds, env.config.AgentOsUrl)
    await controllers.agentos.retryJob(jobTaskIds, env.config.AgentOsUrl)
  }
  // reload the page
  return redirect(`/admin/jobs/runs/${jobRunId}`)
}

export const loader = async ({ request, params, context }: LoaderFunctionArgs) => {
  const ctx = await loadServerContext(context, request)
  const { jobRunId } = params;
  const url = new URL(request.url)
  const page = url.searchParams.get('page')
  const selectedStatuses = url.searchParams.get('statuses')?.split(',').filter(Boolean) || []

  if (!jobRunId) {
    throw new Response('Not Found', { status: 404 });
  }

  const pageSize = 30
  const pageNumber = page ? parseInt(page) : 0

  // Get all tasks to compute status counts
  const [filteredTasks, statusCounts] = await Promise.all([
    ctx.services.readDb.infra.jobTasks.listByJobRunId(
      jobRunId,
      pageSize,
      pageSize * pageNumber,
      selectedStatuses.length > 0 ? selectedStatuses : undefined
    ),
    ctx.services.readDb.infra.jobTasks.countByStatuses(jobRunId)
  ])

  return {
    jobRun: await ctx.services.readDb.infra.jobRuns.loadById(jobRunId),
    tasks: filteredTasks,
    pageNumber,
    pageSize,
    statusCounts,
    selectedStatuses,
  };
};

const statusStyling: Record<string, string> = {
  pending: 'text-yellow-500',
  running: 'text-gray-500 animate-pulse',
  completed: 'text-green-500',
  failed: 'bg-red-500 text-white',
}

const submit = async (jobTaskIds: string[], action: string, jobRunId: string) => {
  await fetch('/admin/job-runs/' + jobRunId, {
    method: 'POST',
    body: JSON.stringify({
      action,
      jobTaskIds,
    }),
  })
}

const updateSearchParams = (
  currentSearch: string,
  updates: Record<string, string | undefined>
) => {
  const searchParams = new URLSearchParams(currentSearch);
  
  Object.entries(updates).forEach(([key, value]) => {
    if (value === undefined || value === '') {
      searchParams.delete(key);
    } else {
      searchParams.set(key, value);
    }
  });

  return searchParams.toString();
};

export default function JobsByStatus() {
  const { jobRun, tasks, pageNumber, statusCounts, selectedStatuses } = useLoaderData<typeof loader>();
  const location = useLocation();
  const [checked, setChecked] = useState<string[]>([])
  const selected = useMemo(() => {
    return new Set(checked)
  }, [checked])
  
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Job Run - {jobRun.name}</h1>
      <div className="flex flex-col gap-4 mb-4">
        <div className="flex flex-wrap gap-2">
          {statusCounts.map(({ status, count }) => {
            const newStatuses = selectedStatuses.includes(status)
              ? selectedStatuses.filter(s => s !== status)
              : [...selectedStatuses, status];
            
            const search = updateSearchParams(location.search, {
              statuses: newStatuses.length > 0 ? newStatuses.join(',') : undefined
            });

            return (
              <a
                key={status}
                href={`${location.pathname}?${search}`}
                className={`px-3 py-1 rounded-full text-sm ${
                  selectedStatuses.includes(status)
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status} ({count})
              </a>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <a 
            href={`${location.pathname}?${updateSearchParams(location.search, {
              page: (pageNumber - 1).toString(),
            })}`}
            className="px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Previous
          </a>
          <a
            href={`${location.pathname}?${updateSearchParams(location.search, {
              page: (pageNumber + 1).toString(),
            })}`}
            className="px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Next
          </a>
          <span className="text-gray-600">Page {pageNumber + 1}</span>
        </div>
        {checked.length > 0 && (
          <Button onClick={async () => {
            await submit(checked, 'retry', jobRun.id)
            setChecked([])
            // reload the page
            setTimeout(() => {
              window.location.reload()
            }, 500)
          }}>
            Retry
          </Button>
        )}
      </div>
      <Card>
        <Suspense fallback={<div>Loading tasks...</div>}>
          <Await resolve={tasks}>
            {(resolvedTasks) => (
              <Table>
                <Table.Header>
                  <Table.Row>
                    <Table.HeaderCell>
                      <input type="checkbox" checked={selected.size === resolvedTasks.length} onChange={(e) => {
                        if (e.target.checked) {
                          setChecked(resolvedTasks.map((task) => task.id))
                        } else {
                          setChecked([])
                        }
                      }} />
                    </Table.HeaderCell>
                    <Table.HeaderCell>Name</Table.HeaderCell>
                    <Table.HeaderCell>Status</Table.HeaderCell>
                    <Table.HeaderCell>Status Message</Table.HeaderCell>
                    <Table.HeaderCell>Started</Table.HeaderCell>
                    <Table.HeaderCell>Updated</Table.HeaderCell>
                    <Table.HeaderCell>Actions</Table.HeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {resolvedTasks.map((task) => (
                    <Table.Row key={task.id}>
                      <Table.Cell>
                        <input type="checkbox" checked={selected.has(task.id)} onChange={(e) => {
                          if (e.target.checked) {
                            setChecked([...checked, task.id])
                          } else {
                            setChecked(checked.filter((id) => id !== task.id))
                          }
                        }} />
                      </Table.Cell>
                      <Table.Cell className='text-xs'>
                        <span className='max-w-[20em] block truncate' title={task.name}>{task.name}</span>
                      </Table.Cell>
                      <Table.Cell className={statusStyling[task.status]}>
                        {task.status}
                        {task.status === 'running' && (
                          <>
                            <span className="text-gray-500 animate-pulse">
                              {` ${(Math.round((Date.now() - (task.started ?? task.created)) / (1000 * 60)))}min`}
                            </span>
                            <HealthBar value={task.progress} />
                          </>
                        )}
                      </Table.Cell>
                      <Table.Cell className='text-xs whitespace-pre-wrap'>
                        {task.statusMessage}
                      </Table.Cell>
                      <Table.Cell>{formatDate(task.started ?? task.created)}</Table.Cell>
                      <Table.Cell>{formatDate(task.updated)}</Table.Cell>
                      <Table.Cell>
                        <Menu trigger={<Menu.ButtonTrigger variant="tertiary" downChevron>Actions</Menu.ButtonTrigger>}>
                          <Menu.Body>
                            <Menu.Item onClick={() => {
                              alert(JSON.stringify(task.metadata))
                            }}>
                              View meta
                            </Menu.Item>
                            <Menu.Item asChild>
                              <a
                                href={`https://dash.cloudflare.com/9aab61b3a73d5997756f13d871bfbebb/workers/workflows/${task.workflowName}/instance/${task.workflowInstanceId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                View in Cloudflare
                              </a>
                            </Menu.Item>
                            <Menu.Item asChild>
                              <Button onClick={(e) => {
                                e.preventDefault()
                                submit([task.id], 'retry', jobRun.id).then(() => {
                                  // reload the page
                                  setTimeout(() => {
                                    window.location.reload()
                                  }, 500)
                                })
                              }}>
                                Retry
                              </Button>
                            </Menu.Item>
                          </Menu.Body>
                        </Menu>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table>
            )}
          </Await>
        </Suspense>
      </Card>
    </div>
  );
}
