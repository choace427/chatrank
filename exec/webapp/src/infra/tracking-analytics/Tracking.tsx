import { MixpanelTracking } from "./mixpanel/MixpanelTracking"
import { useClientConfig } from "~/services/session/useSession"

type Props = {
  children: React.ReactNode
}

export const Tracking = ({ children }: Props) => {
  const clientConfig = useClientConfig()

  if (clientConfig.tier !== 'production') {
    return <>{children}</>
  }

  return (
    <MixpanelTracking>
      {children}
    </MixpanelTracking>
  )
}