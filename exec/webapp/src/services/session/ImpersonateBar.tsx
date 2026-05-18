import { styled } from '@chatrank/styled'
import { useClientConfig } from '@/services/session/useSession'

const Bar = styled.div('w-full flex flex-row justify-center items-center bg-blue-600 text-white py-1 px-2 gap-2')

export const ImpersonateBar = () => {
  const config = useClientConfig()
  return (
    <Bar>
      <p>You are viewing a client’s account.</p>
      <a
        href={config.APIUrl + '/api/auth/unimpersonate'}
        className="underline"
      >
        Click to return to your own account
      </a>
    </Bar>
  )
}