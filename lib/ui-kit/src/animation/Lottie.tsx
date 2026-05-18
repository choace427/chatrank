import { useEffect, cloneElement } from "react";
import type { useLottie } from 'lottie-react'


import aiBlob from "./lottie-files/ai-blob.json";
import loader from "./lottie-files/loader.json";

let lottieHook: typeof useLottie | undefined
let lottieLoaderPromise: Promise<void> | undefined

type LottieProps = {
  animationData: unknown
  loop?: boolean
  speed?: number
  playing?: boolean
  className?: string
} & React.HTMLAttributes<HTMLDivElement>
const Lottie = (props: LottieProps) => {
  const { speed, loop, animationData, playing, ...rest } = props
  if (!lottieHook) {
    throw new Error('Lottie hook not initialized')
  }
  const api = lottieHook({
    animationData,
    loop,
    autoplay: false,
    ...rest
  })

  useEffect(() => {
    if (api.animationLoaded) {
      if (playing) {
        api.play()
      } else {
        api.pause()
      }
    }
  }, [playing, api])

  useEffect(() => {
    api.setSpeed(speed ?? 1)
  }, [speed])

  return cloneElement(api.View, rest)
}

const LottieLoader = (props: { children: React.ReactNode }) => {
  useEffect(() => {
    if (!lottieLoaderPromise) {
      lottieLoaderPromise = new Promise(async (resolve) => {
        lottieHook = (await import('lottie-react')).useLottie
        resolve()
      })
    }
  }, [])
  if (lottieHook) {
    return props.children
  }
  return null
}

export const EagerLottieLoader = () => {
  return (
    <LottieLoader>{null}</LottieLoader>
  )
}

export const AiBlob = (props: Omit<LottieProps, 'animationData'>) => (
  <LottieLoader>
    <Lottie animationData={aiBlob} speed={4} loop={true} {...props} />
  </LottieLoader>
);

export const Loader = (props: Omit<LottieProps, 'animationData'>) => (
  <LottieLoader>
    <Lottie animationData={loader} speed={1} loop={true} {...props} style={{ transform: 'scaleX(-1)', ...props.style }}/>
  </LottieLoader>
);
