import { create } from 'zustand'

interface UiState {
  overrideSnapshotDate?: string
  setOverrideSnapshotDate: (date: string | undefined) => void
}

export const useUiState = create<UiState>((set) => ({
  overrideSnapshotDate: undefined,
  setOverrideSnapshotDate: (date) => set({ overrideSnapshotDate: date }),
}))
