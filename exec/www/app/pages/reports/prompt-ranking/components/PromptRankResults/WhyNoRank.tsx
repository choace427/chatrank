import { NullSuspense } from '@chatrank/ui-kit'
import { useReportData } from '../../hooks/ReportAgentContext';

export const WhyNoRank = () => {
  const whyNoRanked = useReportData('whyNoRanked')

  return (
    <NullSuspense values={{ whyNoRanked }} fallback={<span className="animate-pulse opacity-80">Finding reasons...</span>}>
      {({ whyNoRanked }) => (
        <span>{whyNoRanked.reason}</span>
      )}
    </NullSuspense>
  )
}