export const awaitAll = async <T extends Record<string, Promise<any>>>(
  promises: T
): Promise<{ [K in keyof T]: Awaited<T[K]> }> => {
  const entries = Object.entries(promises)
  const awaitedValues = await Promise.all(entries.map(([_, promise]) => promise))
  return Object.fromEntries(
    entries.map(([key], i) => [key, awaitedValues[i]])
  ) as { [K in keyof T]: Awaited<T[K]> }
}