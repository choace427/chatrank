import { useCallback, useEffect, useState, useRef, useMemo } from 'react'

// todo figure out why remix isn't working here
const cbs: (() => void)[] = []
const handleSetSearchParams = (updater: (oldParams: URLSearchParams) => URLSearchParams | string) => {
  const search = updater(new URLSearchParams(window.location.search)).toString()
  window.history.pushState(null, '', `?${search}`)
  for (const otherCb of cbs) {
    otherCb()
  }
}

type UseSearchParamsReturn = [
  URLSearchParams,
  (updater: (oldParams: URLSearchParams) => URLSearchParams | string) => void
]
const useSearchParams = (): UseSearchParamsReturn => {
  const [params, setParams] = useState(() => new URLSearchParams(window.location.search))
  const cb = useCallback(() => {
    setParams(new URLSearchParams(window.location.search))
  }, [])
  useEffect(() => {
    cbs.push(cb)
    return () => {
      cbs.splice(cbs.indexOf(cb), 1)
    }
  }, [cb])
  return [
    params,
    handleSetSearchParams,
  ] as const
}

export const useBrandName = () => {
  const [params] = useSearchParams()
  const brand = params.get('brand')
  return brand
}

export const useModel = () => {
  const [params] = useSearchParams()
  const model = params.get('model') ?? 'gpt-4'
  return model
}

const makeParamSetter = (key: string) => () => {
  const [params, setSearchParams] = useSearchParams()
  return useCallback((value: string) => {
    console.log(`inputs:: set ${key} to ${value}`)
    setSearchParams(
      (oldParams) => {
        const p = oldParams.toString()
        const newP = new URLSearchParams(p)
        newP.set(key, value)
        return newP
      }
    );
  }, [setSearchParams, params])
}

const makeParamHook = (key: string) => (): [string | null, (value: string | null) => void] => {
  const [params, setSearchParams] = useSearchParams()
  const setValue = useCallback((value: string | null) => {
    setSearchParams(
      (oldParams) => {
        const p = oldParams.toString()
        const newP = new URLSearchParams(p)
        if (value === null) newP.delete(key)
        else newP.set(key, value)
        return newP
      }
    );
  }, [setSearchParams, params])
  const value = useMemo(() => params.get(key), [params, key])
  return [value, setValue]
}

type BatchSetterArgs = {
  model?: string
  prompt?: string
  brand?: string
}

export const useBatchSetter = () => {
  const [params, setSearchParams] = useSearchParams()
  return useCallback((args: BatchSetterArgs) => {
    console.log('inputs:: outer batch set', args)
    setSearchParams(
      (oldParams) => {
        console.log('inputs:: batch set', args)
        const p = oldParams.toString()
        const newP = new URLSearchParams(p)
        for (const [key, value] of Object.entries(args)) {
          newP.set(key, value ?? '') 
        }
        return newP.toString()
      },
    );
  }, [setSearchParams, params])
}

export const useSetModel = makeParamSetter('model')

export const useSetPrompt = makeParamSetter('prompt')

export const usePrompt = () => {
  const [params] = useSearchParams()
  const prompt = params.get('prompt')
  return prompt
}

export const useSkipTyper = () => {
  const [params] = useSearchParams()
  const skipTyper = params.get('skipTyper') === 'true'
  return skipTyper
}

export const useCompetitorBrand = makeParamHook('competitorBrand')
