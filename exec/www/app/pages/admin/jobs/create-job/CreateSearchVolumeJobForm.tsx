import type { ActionFunctionArgs } from '@remix-run/cloudflare'
import { z } from 'zod'

import { getEnv, controllers } from '@chatrank/api';
import {
  FormGroup,
  FormLabel,
  TextArea,
  RadioButtonGroup,
  SectionTitle
} from './FormCommon';

export const CreateSearchVolumeJobFormData = z.object({
  jobType: z.literal('search-volume'),
  ids: z.string(),
  force: z.string().optional(),
})

export type CreateSearchVolumeJobFormData = z.infer<typeof CreateSearchVolumeJobFormData>

export const defaultCreateSearchVolumeJobFormData: CreateSearchVolumeJobFormData = {
  jobType: 'search-volume',
  ids: '',
  force: '',
}


export const handleSubmitSearchVolumeJob =  async (form: CreateSearchVolumeJobFormData, args: ActionFunctionArgs) => {
  const { context } = args
  const env = getEnv(context)
  
  console.log('submit job', form)

  let ids: string[] = []
  if (!form.ids) {
    throw new Error('IDs are required')
  }
  ids = form.ids.split(',').map(id => id.trim())

  await controllers.agentos.triggerSearchVolumeJob({
    ids,
    agentOsUrl: env.config.AgentOsUrl,
    force: form.force === 'true',
  })

  return new Response(null, {
    status: 302,
    headers: {
      Location: '/admin/jobs/running'
    }
  })
}

export const validateSearchVolumeJob = (formData: CreateSearchVolumeJobFormData): [boolean, Record<string, string>] => {
  return [true, {}]
};


type CreateSearchVolumeJobFormProps = {
  formData: CreateSearchVolumeJobFormData
  setFormData: (formData: CreateSearchVolumeJobFormData) => void
  errors: Record<string, string>
}
export const CreateSearchVolumeJobForm = ({ formData, setFormData, errors }: CreateSearchVolumeJobFormProps) => {
  return (
    <>
      <FormGroup>
        <SectionTitle>IDs:</SectionTitle>
        <FormLabel required>Enter comma-separated organization IDs or brand IDs:</FormLabel>
        <TextArea
          name="ids"
          value={formData.ids}
          onChange={(e) => setFormData({ ...formData, ids: e.target.value })}
          placeholder="org1, org2, org3"
          error={errors.ids}
        />
      </FormGroup>

      <FormGroup className="mt-4">
        <SectionTitle>Force Refresh:</SectionTitle>
        <RadioButtonGroup
          options={[
            { value: 'true', label: 'Yes' },
            { value: 'false', label: 'No' }
          ]}
          name="force"
          selectedValue={formData.force === 'true' ? 'true' : 'false'}
          onChange={(e) => setFormData({ ...formData, force: e.target.value })}
          idPrefix="force"
          className="mt-2"
        />
      </FormGroup>
    </>
  )
}