import { useMemo } from 'react'

type NonNullValues<T extends object> = {
  [Key in keyof T]: T[Key] extends null | undefined ? never : NonNullable<T[Key]>
}
type NullSuspenseProps<T extends object> = {
  children: (value: NonNullValues<T>) => React.ReactNode
  fallback?: React.ReactNode
  values: T
}
export const NullSuspense = <T extends object>({ values, children, fallback }: NullSuspenseProps<T>) => {
  const hasNulls = useMemo(() => {
    return Object.values(values).some((value) => value === null || value === undefined)
  }, [values])
  return hasNulls ? (fallback ?? <></>) : children(values as NonNullValues<T>)
}
