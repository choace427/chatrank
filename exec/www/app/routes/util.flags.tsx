// sitemap: ignore
import { useLoaderData, useSubmit } from '@remix-run/react'
import { UserFlags, getSetCookieHeader, loadFlags } from '~/services/flags/useFlags'
import { styled } from '@chatrank/styled'

const ToggleContainer = styled.div<{ enabled: boolean }>((props) => ({
  'w-10 h-5 flex items-center justify-center rounded-full bg-gray-200 relative': true,
  'cursor-pointer': true,
  'bg-gray-300': !props.enabled,
  'bg-orange-500': props.enabled,
}), ['enabled'])
const ToggleBall = styled.div<{ enabled: boolean }>((props) => ({
  'transition-all duration-300 ease-in-out absolute': true,
  'size-3.5 rounded-full bg-white': true,
  'left-0.5': !props.enabled,
  'left-5.5': props.enabled,
}), ['enabled'])

// Loader to read flags from cookie
export async function loader({ request }: { request: Request }) {
  return { flags: await loadFlags(request) }
}

// Action to update flags
export async function action({ request }: { request: Request }) {
  const formData = await request.formData()
  const flag = formData.get('flag') as keyof UserFlags
  const value = formData.get('value') === 'true'

  const currentFlags = await loadFlags(request)
  
  const newFlags = {
    ...currentFlags,
    [flag]: value,
  }

  // Validate new flags
  const validFlags = UserFlags.parse(newFlags)

  console.log(validFlags)

  return new Response(JSON.stringify({ flags: validFlags }), { headers: await getSetCookieHeader(validFlags) })
}

type ToggleProps = {
  value: boolean
}
const Toggle = ({ value }: ToggleProps) => {
  return (
    <ToggleContainer enabled={value}>
      <ToggleBall enabled={value} />
    </ToggleContainer>
  )
}

export default function FeatureFlags() {
  const { flags } = useLoaderData<typeof loader>()
  const submit = useSubmit()

  const toggleFlag = (flag: keyof UserFlags) => {
    const formData = new FormData()
    formData.append('flag', flag)
    formData.append('value', (!flags[flag]).toString())
    submit(formData, { method: 'post' })
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-semibold mb-6">Feature Flags</h1>
      
      <div className="space-y-4">
        {Object.entries(flags).map(([flag, value]) => (
          <div 
            key={flag}
            className="flex items-center justify-between p-4 bg-white rounded-lg shadow"
          >
            <div>
              <h3 className="font-medium">{flag}</h3>
              <p className="text-sm text-gray-500">
                Current value: {value.toString()}
              </p>
            </div>
            
            <button
              onClick={() => toggleFlag(flag as keyof UserFlags)}
              className={`
                px-4 py-2 rounded-md font-medium
                flex items-center gap-2 cursor-pointer
              `}
            >
              {value ? 'Enabled' : 'Disabled'}
              <Toggle value={value} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
