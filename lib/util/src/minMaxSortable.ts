const minSortable = <T>(a: T, b: T, compare: (a: T, b: T) => number) => {
  if (compare(a, b) < 0) return a
  return b
}

const maxSortable = <T>(a: T, b: T, compare: (a: T, b: T) => number) => {
  if (compare(a, b) > 0) return a
  return b
}

export const makeMinMaxSortable = <T>(compare: (a: T, b: T) => number) => {
  return {
    min: (a: T, b: T) => minSortable(a, b, compare),
    max: (a: T, b: T) => maxSortable(a, b, compare),
  }
}

export const MinMaxString = makeMinMaxSortable<string>((a, b) => a.localeCompare(b))
