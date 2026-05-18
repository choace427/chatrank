export type MeasurePromisesResult = {
  status: 'success'
  total: number
  timers: Record<string, number>
} | {
  status: 'error'
  total: number
  error: string
}

export const measurePromises = async (promises: Record<string, Promise<any>>): Promise<MeasurePromisesResult> => {
  const start = Date.now()
  const timers = new Map()
  try {
    await Promise.all(Object.entries(promises).map(([key, promise]) => promise.then(() => timers.set(key, Date.now() - start))))
    return {
      status: 'success',
      total: Date.now() - start,
      timers: Object.fromEntries(timers),
    }
  } catch (error: unknown) {
    const errorMessage = error instanceof Error 
      ? `${error.message}\n${error.stack}`
      : String(error)
      
    return {
      status: 'error',
      total: Date.now() - start,
      error: errorMessage,
    }
  }
}
