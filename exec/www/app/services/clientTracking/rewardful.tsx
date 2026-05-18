import { ClientOnly, useOnClientOnce } from '@chatrank/ui-kit'
import { create } from 'zustand'

// Declare types for Rewardful
type RewardfulFunction = {
  (...args: any[]): void;
  q?: any[];
}

// Extend the global window type
declare global {
  interface Window {
    _rwq: string;
    rewardful: RewardfulFunction;
  }
}

export const useRewardfulStore = create<{
  referral: string | undefined;
  setReferral: (referral: string | undefined) => void;
}>((set) => ({
  referral: undefined,
  setReferral: (referral) => set({ referral }),
}))

export const Rewardful = () => {
  const { referral, setReferral } = useRewardfulStore()
  
  useOnClientOnce(() => {
    // Safely assign to window instead of globalThis
    window._rwq = 'rewardful'
    window.rewardful = window.rewardful || function(...args) {
      window.rewardful.q = window.rewardful.q || []
      window.rewardful.q.push(args)
    }
  
    window.rewardful('ready', function() {
      if (referral) {
        setReferral(referral)
      }
    });
  }, true)

  return (
    <ClientOnly>
      <>
        <script async src='https://r.wdfl.co/rw.js' data-rewardful='a98ce8'></script>
      </>
    </ClientOnly>
  )
}