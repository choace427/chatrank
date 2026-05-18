import { useBrandAndOrganization } from '@/services/session/useSession'
import { useUiState } from '../ui'

export const useSnapshotDate = () => {
  const { brand } = useBrandAndOrganization()
  const overrideSnapshotDate = useUiState((state) => state.overrideSnapshotDate)
  return (overrideSnapshotDate || brand?.currentSnapshotDate) ?? null
}

export const useSnapshotDateOrThrow = () => {
  const snapshotDate = useSnapshotDate()
  if (!snapshotDate) {
    throw new Error('Snapshot date not found')
  }
  return snapshotDate
}
  