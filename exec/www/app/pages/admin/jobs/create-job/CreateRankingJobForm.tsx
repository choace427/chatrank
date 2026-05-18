import type { ActionFunctionArgs } from '@remix-run/cloudflare'
import { z } from 'zod'
import { Button } from '@chatrank/ui-kit'
import { getEnv, controllers } from '@chatrank/api';
import { formatDate, weekFloor, Durations } from '@chatrank/util';
import {
  FormGroup,
  FormLabel,
  TextInput,
  TextArea,
  RadioButtonGroup,
  SectionTitle
} from './FormCommon';

export const CreateRankingJobFormData = z.object({
  jobType: z.literal('rankings'),
  ids: z.string(),
  name: z.string(),
  note: z.string(),
  dates: z.string(),
  useNativeRag: z.enum(['true', 'false']).optional().default('false')
})

export type CreateRankingJobFormData = z.infer<typeof CreateRankingJobFormData>

export const defaultCreateRankingJobFormData: CreateRankingJobFormData = {
  jobType: 'rankings',
  ids: '',
  name: '',
  note: '',
  dates: '',
  useNativeRag: 'false'
}


const rangeToDates = (startDateInput: string, endDateInput: string, runEveryDaysInput: string) => {
  const startDate = new Date(startDateInput);
  const endDate = new Date(endDateInput);
  const runEveryDays = parseInt(runEveryDaysInput);

  const dates: string[] = [];
  let currentDate = new Date(startDate);
  currentDate = new Date(weekFloor(currentDate.getTime()))

  if (currentDate > endDate) {
    throw new Error('Start date is greater than end date')
  }

  while (currentDate <= endDate) {
    dates.push(currentDate.toISOString().split('T')[0]);
    currentDate.setDate(currentDate.getDate() + runEveryDays);
  }

  return dates
}

const parseDateRange = (dateRange?: string, startDate?: string, endDate?: string) => {
  if (dateRange === 'custom') {
    const startOfWeek = formatDate(weekFloor(Date.now()))
    return rangeToDates(startDate ?? startOfWeek, endDate ?? startOfWeek, '7')
  } else if (dateRange === 'this-week') {
    return [formatDate(weekFloor(Date.now()))]
  } else if (dateRange === 'last-week') {
    return [formatDate(weekFloor(Date.now() - Durations.week)), formatDate(weekFloor(Date.now()))]
  } else if (dateRange === 'backfill') {
    return rangeToDates(
      formatDate(weekFloor(Date.now() - (4 * Durations.week))),
      formatDate(weekFloor(Date.now())),
      '7'
    )
  }
  return []
}

export const handleSubmitRankingJob =  async (form: CreateRankingJobFormData, args: ActionFunctionArgs) => {
  const { context } = args
  const env = getEnv(context)
  
  const dates = form.dates ? form.dates.split(',').map(d => d.trim()) : []

  await controllers.agentos.triggerRankingJob({
    ids: form.ids.split(',').map(id => id.trim()),
    dates,
    all: false,
    agentOsUrl: env.config.AgentOsUrl,
    name: form.name,
    note: form.note,
    useNativeRag: form.useNativeRag === 'true',
  })

  return new Response(null, {
    status: 302,
    headers: {
      Location: '/admin/jobs/running'
    }
  })
}

export const validateRankingJob = (formData: CreateRankingJobFormData): [boolean, Record<string, string>] => {
  const newErrors: Record<string, string> = {};

  // Validate name (required)
  if (!formData.name.trim()) {
    newErrors.name = 'Name is required';
  }

  // Validate IDs
  if (!formData.ids.trim()) {
    newErrors.ids = 'IDs are required';
  } else {
    const orgIds = formData.ids.split(',').map(id => id.trim());
    const validFormat = orgIds.every(id => /^[a-zA-Z0-9_]+$/.test(id));
    if (!validFormat) {
      newErrors.ids = 'IDs must only contain letters, numbers, and underscores';
    }
  }

  // Validate dates if 'custom' is selected
  if (!formData.dates) {
    newErrors.dates = 'Dates are required';
  }

  if (formData.dates.split(',').length < 1) {
    newErrors.dates = 'At least one date is required';
  }

  if (formData.dates.split(',').some(d => !d.trim().match(/^\d{4}-\d{2}-\d{2}$/))) {
    newErrors.dates = 'All dates must be valid YYYY-MM-DD';
  }

  return [Object.keys(newErrors).length === 0, newErrors]
};


type CreateRankingJobFormProps = {
  formData: CreateRankingJobFormData
  setFormData: (formData: CreateRankingJobFormData) => void
  errors: Record<string, string>
}
export const CreateRankingJobForm = ({ formData, setFormData, errors }: CreateRankingJobFormProps) => {
  return (
    <>
      <FormGroup>
        <FormLabel required>Name:</FormLabel>
        <TextInput
          name="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Backfill for Nike"
          required
          error={errors.name}
        />
      </FormGroup>

      <FormGroup>
        <FormLabel>Note:</FormLabel>
        <TextArea
          name="note"
          value={formData.note}
          onChange={(e) => setFormData({ ...formData, note: e.target.value })}
          placeholder="Backfilling data for new customer"
        />
      </FormGroup>

      <FormGroup>
        <SectionTitle>Run on data:</SectionTitle>
        <TextArea
          name="ids"
          value={formData.ids}
          onChange={(e) => setFormData({ ...formData, ids: e.target.value })}
          placeholder="Enter comma-separated IDs"
          error={errors.ids}
        />
      </FormGroup>

      <FormGroup>
        <SectionTitle>Use Native RAG:</SectionTitle>
        <RadioButtonGroup
          options={[
            { value: 'true', label: 'Yes' },
            { value: 'false', label: 'No' }
          ]}
          name="useNativeRag"
          selectedValue={formData.useNativeRag}
          onChange={(e) => setFormData({
            ...formData,
            useNativeRag: e.target.value === 'true' ? 'true' : 'false'
          })}
          idPrefix="useNativeRag"
        />
      </FormGroup>

      <FormGroup className="space-y-4">
        <SectionTitle>Dates:</SectionTitle>
        <div className='flex flex-row gap-2'>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setFormData({ ...formData, dates: formatDate(Date.now()) })
            }}
          >
            Today
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              const dates = []
              for (let i = 5; i >= 0; i--) {
                dates.push(formatDate(weekFloor(Date.now() - i * Durations.week)))
              }
              setFormData({ ...formData, dates: dates.join(',') })
            }}
          >
            Backfill
          </Button>
        </div>
        <TextArea
          name="dates"
          value={formData.dates}
          onChange={(e) => setFormData({ ...formData, dates: e.target.value })}
          placeholder="YYYY-MM-DD, YYYY-MM-DD"
          error={errors.dates}
        />
      </FormGroup>
    </>
  )
}