export const make = (items: string[]): string => {
  return items.map(btoa).join(':')
}

export const parse = (cursor: string | null): null | string[] => {
  if (!cursor) return null
  const bits = cursor.split(':')
  if (bits.length !== 2) return null
  return bits.map(atob)
}
