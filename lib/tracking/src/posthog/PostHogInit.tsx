import { useEffect, useRef } from 'react';
import posthog from 'posthog-js';

type Props = {
  userId?: string
  identifiers?: Record<string, string | undefined>
}
export const PosthogInit = ({ userId, identifiers }: Props) => {
  const didInit = useRef(false)
  useEffect(() => {
    if (!didInit.current) {
      posthog.init('phc_n4o0Wm9K3ZJRNwRSgmQR3ctXEcQ3wsw9VxiMMIlza35', {
        api_host: 'https://us.i.posthog.com',
        person_profiles: 'always', // or 'always' to create profiles for anonymous users as well
      });
    }
    didInit.current = true

    if (userId) {
      posthog.identify(userId, {
        ...identifiers
      })
    }
  }, [userId, identifiers])

  return null
}
