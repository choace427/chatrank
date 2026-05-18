import { z } from 'zod'
import type { MetaFunction, ActionFunctionArgs, LoaderFunctionArgs } from '@remix-run/cloudflare';
import { json } from '@remix-run/cloudflare';
import { Form, Link } from '@remix-run/react';
import { buildMeta } from '~/util/buildMeta';
import { useCallback, useMemo, useState } from 'react';
import { handleSubmitRankingJob, CreateRankingJobForm, CreateRankingJobFormData, defaultCreateRankingJobFormData, validateRankingJob } from './CreateRankingJobForm';
import { handleSubmitSearchVolumeJob, CreateSearchVolumeJobForm, CreateSearchVolumeJobFormData, defaultCreateSearchVolumeJobFormData, validateSearchVolumeJob } from './CreateSearchVolumeJobForm'
import { Button } from '@chatrank/ui-kit'; 

const JobFormData = z.discriminatedUnion('jobType', [
  CreateRankingJobFormData,
  CreateSearchVolumeJobFormData
])

type JobFormData = z.infer<typeof JobFormData>

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "Admin • Jobs",
  });
};

export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  const url = new URL(request.url);

  return json({
    defaultValues: {
      jobType: url.searchParams.get('jobType') || '',
      runOnData: url.searchParams.get('runOnData') || 'specific',
      ids: url.searchParams.get('ids') || '',
      name: url.searchParams.get('name') || '',
      note: url.searchParams.get('note') || '',
    }
  });
};

export const action = async (args: ActionFunctionArgs) => {
  const { request } = args
  
  if (request.method === 'POST') {
    const formData = await request.formData();
    const form = JobFormData.parse(Object.fromEntries(formData))
    const jobType = form.jobType

    if (jobType === 'rankings') {
      return await handleSubmitRankingJob(form, args)
    } else if (jobType === 'search-volume') {
      return await handleSubmitSearchVolumeJob(form, args)
    }
  
    // redirect to running jobs
    return new Response(null, {
      status: 302,
      headers: {
        Location: '/admin/jobs/running'
      }
    })
  }
}

const jobOptions = [
  { value: 'rankings', label: 'Rankings', defaultValues: defaultCreateRankingJobFormData, description: 'Run core rankings jobs to generate responses for prompts and derived datasets' },
  { value: 'search-volume', label: 'Search Volume', defaultValues: defaultCreateSearchVolumeJobFormData, description: 'Generate search volume data (including historical)' },
] as const


export const CreateJob = () => {
  const [formData, setFormData] = useState<JobFormData | null>(null);

  const [isValid, errors] = useMemo((): [boolean, Record<string, string>] => {
    if (!formData) return [false, {}]
    if (formData.jobType === 'rankings') {
      return validateRankingJob(formData)
    } else if (formData.jobType === 'search-volume') {
      return validateSearchVolumeJob(formData)
    }
    return [false, {}]
  }, [formData])

  const handleSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isValid && formData) {
      e.currentTarget.submit();
    }
  }, [isValid, formData])

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Create Job</h1>
        <Link 
          to="/admin/jobs/running"
          className="bg-orange-100 text-orange-700 px-4 py-2 rounded-lg hover:bg-orange-200 transition-colors"
        >
          View Jobs
        </Link>
      </div>

      <Form method="post" className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Job Type:</label>
            <div className="grid grid-cols-3 gap-4 pb-8">
              {jobOptions.map((option) => (
                <label key={option.value} className="bg-white rounded-lg shadow-sm p-4 hover:shadow-md transition-shadow cursor-pointer">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="jobType"
                      value={option.value}
                      checked={formData?.jobType === option.value}
                      onChange={() => setFormData(option.defaultValues)}
                      className="w-4 h-4 text-orange-500"
                    />
                    <div>
                      <div className="font-medium">{option.label}</div>
                      <div className="text-sm text-gray-600">
                        {option.description}
                      </div>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
          {formData && formData.jobType === 'rankings' && (
            <CreateRankingJobForm
              formData={formData}
              setFormData={setFormData}
              errors={errors}
            />
          )}
          {formData && formData.jobType === 'search-volume' && (
            <CreateSearchVolumeJobForm
              formData={formData}
              setFormData={setFormData}
              errors={errors}
            />
          )}
        </div>
        <Button
          type="submit"
          size="lg"
          disabled={!isValid}
        >
          Create Job
        </Button>
      </Form>
    </div>
  );
}
