type PromiseState = 'pending' | 'fulfilled' | 'rejected'
type Resolver<T> = (value: T) => void
type Rejecter = (reason?: any) => void
export type InvertedPromise<T> = {
  resolve: Resolver<T>
  reject: Rejecter
  state: PromiseState
  data: Promise<T>
  value?: T
}

export const makeInvertedPromise = <T>(): InvertedPromise<T> => {
  const invertedBuilder: Partial<InvertedPromise<T>> = {
    state: 'pending',
  }
  invertedBuilder.data = new Promise<T>((res, rej) => {
    invertedBuilder.resolve = (value) => {
      if (invertedBuilder.state !== 'pending') {
        return
      }
      res(value)
      invertedBuilder.state = 'fulfilled'
      invertedBuilder.value = value
    }
    invertedBuilder.reject = (...args) => {
      if (invertedBuilder.state !== 'pending') {
        return
      }
      rej(...args)
      invertedBuilder.state = 'rejected'
    }
  })

  return invertedBuilder as InvertedPromise<T>
}
