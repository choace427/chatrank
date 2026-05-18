export const filterNonNull = <T>(arr: (T | null | undefined)[]): T[] => arr.filter((v): v is T => v !== null && v !== undefined)
