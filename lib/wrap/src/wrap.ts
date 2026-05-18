export type Wrap<SuccessType, ErrorType> = {
  ok: true
  value: SuccessType
} | {
  ok: false
  error: ErrorType
}

export const ok = <SuccessType>(value: SuccessType): Wrap<SuccessType, never> => ({
  ok: true,
  value
})

export const error = <ErrorType>(error: ErrorType): Wrap<never, ErrorType> => ({
  ok: false,
  error
})

export const tryCatch = async <SuccessType, ErrorType>(
  value: Promise<SuccessType>,
  errorMapper: (error: unknown) => ErrorType
): Promise<Wrap<SuccessType, ErrorType>> => {
  try {
    const result = await value
    return ok(result)
  } catch (e) {
    return error(errorMapper(e))
  }
}

// export const wrapFn = <ErrorType, Fn extends (...args: any) => any>(
//   fn: Fn,
//   errorMapper: (error: unknown) => ErrorType
// ): (args: Parameters<Fn>) => Promise<Wrap<ReturnType<Fn>, ErrorType>> => {
//   return async (...args) => {
//     return tryCatch(fn(...args), (error) => errorMapper(error))
//   }
// }
  

// const a = wrapFn((a: number) => a + 1, (e) => ({ e }))
// const val = a(2)