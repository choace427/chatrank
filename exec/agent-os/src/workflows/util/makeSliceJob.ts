export type SliceJob = [string, () => Promise<void>]
export const makeSliceJobs = (count: number, fn: (base: number, value: number) => SliceJob): SliceJob[] => {
  const out: SliceJob[] = []
  for (let i = 0; i < count; i++) {
    out.push(fn(count, i))
  }
  return out
}