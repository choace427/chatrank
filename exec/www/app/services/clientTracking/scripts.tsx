import { useOnClient } from '@chatrank/ui-kit'
import mixpanel from "mixpanel-browser";
import { GoogleAnalytics } from './GoogleAnalytics'
import { Rewardful } from './rewardful'

type Props = {
  children: React.ReactNode
}
export const TrackingScripts = ({ children }: Props) => {
  useOnClient(() => {
    mixpanel.init('3d5695e3d98d431f2f24dfa369465db2', {
      debug: true,
      track_pageview: true,
      persistence: "localStorage",
    });
  }, true)
  
  return (
    <>
      <Rewardful />
      <GoogleAnalytics>
        {children}
      </GoogleAnalytics>
    </>
  )
}