export const keysOf = <T extends object>(o: T) => Object.keys(o) as (keyof T)[]

export const atLeastOneKeysOf = <T extends object>(o: T) => Object.keys(o) as [keyof T, ...(keyof T)[]]