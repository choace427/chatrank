import { type RefObject, useState, useEffect, useRef, DependencyList, useCallback } from 'react'

type Cancelable = { promise: Promise<void>, cancel: () => void }

type Sleeper = {
  sleep: (time: number) => Promise<void>
  capture: (cb: () => void | Promise<void>) => Promise<void>
  cancelable: (c: Cancelable) => Promise<void>
  cancel: () => void
}

const elementIsVisibleInViewport = (el: HTMLElement, partiallyVisible = false): boolean => {
  const { top, left, bottom, right } = el.getBoundingClientRect();
  const { innerHeight, innerWidth } = window;
  return partiallyVisible
    ? ((top > 0 && top < innerHeight) ||
        (bottom > 0 && bottom < innerHeight)) &&
        ((left > 0 && left < innerWidth) || (right > 0 && right < innerWidth))
    : top >= 0 && left >= 0 && bottom <= innerHeight && right <= innerWidth;
};

const waitForInViewCancelable = (ref: RefObject<HTMLDivElement | HTMLSpanElement | null>): Cancelable => {
  let interval: ReturnType<typeof setInterval> | undefined
  const promise = new Promise<void>((resolve) => {
    interval = setInterval(() => {
      if (ref.current && elementIsVisibleInViewport(ref.current)) {
        clearInterval(interval)
        resolve()
      }
    }, 100)
  })
  return {
    promise,
    cancel: () => clearInterval(interval)
  }
}

const makeSleeper = (): Sleeper => {
  let timeout: ReturnType<typeof setTimeout> | undefined
  const active: (() => void)[] = []
  let canceled = false
  const sleep = (time: number): Promise<void> => new Promise((resolve, reject) => {
    if (canceled) {
      reject(new Error('Sleeper cancelled'))
      return
    }
    const cancel = () => {
      reject(new Error('Sleeper cancelled'))
      clearTimeout(timeout)
    }
    active.push(cancel)
    timeout = setTimeout(() => {
      active.splice(active.indexOf(cancel), 1)
      resolve()
    }, time)
  })

  const cancelable = async (c: Cancelable): Promise<void> => {
    active.push(c.cancel)
    return c.promise
  }

  return {
    sleep,
    cancelable,
    async capture (cb: () => void | Promise<void>): Promise<void> {
      try {
        await cb()
      } catch (e) {
        if (e instanceof Error && e.message === 'Sleeper cancelled') {
          return
        }
        throw e
      }
    },
    cancel() {
      active.forEach((cancel) => cancel())
    }
  }
}

const typeText = async (
  sleep: (time: number) => Promise<void>,
  text: string,
  direction: 'type' | 'delete',
  onText: (text: string) => void,
  options: SleepOptions
) => {
  const start = direction === 'delete' ? text.length : 0
  const check = (i: number) => direction === 'delete' ? i >= 0 : i <= text.length
  const step = direction === 'delete' ? -1 : 1
  for (let i = start; check(i); i += step) {
    onText(text.slice(0, i))
    if (direction === 'type') {
      await sleepForChar(sleep, text[i - 1], options)
    } else {
      await sleep(40)
    }
  }
}

type SleepOptions = {
  periodSleep?: number
  charSleepMin?: number
  charSleepRange?: number
}
const sleepForChar = (
  sleep: (time: number) => Promise<void>,
  char: string,
  options: SleepOptions
): Promise<void> => {
  if (char === '.') {
    return sleep(options.periodSleep ?? 1000)
  } else {
    const min = options.charSleepMin ?? 20
    const range = options.charSleepRange ?? 20
    return sleep(min + (Math.random() * range))
  }
}

type CycledPhrasesProps = {
  phrases: [string, ...string[]]
  startFull?: boolean
  transitionSleep?: number
  fullTextSleep?: number
} & SleepOptions

export const useCycledPhrases = (props: CycledPhrasesProps) => {
  const { phrases, startFull } = props
  const [text, setText] = useState(props.startFull ? props.phrases[0] : '')
  const sleeper = makeSleeper()
  const { sleep } = sleeper

  useEffect(() => {
    let phraseIndex = 0
    let running = true
    let skipGrow = startFull

    sleeper.capture(async () => {
      while (running) {
        const phrase = phrases[phraseIndex]
        if (!skipGrow) {
          skipGrow = false
          await typeText(sleep, phrase, 'type', setText, props)
        }

        await sleep(props.fullTextSleep ?? 3000)

        await typeText(sleep, phrase, 'delete', setText, props)

        await sleep(props.transitionSleep ?? 200)

        phraseIndex = (phraseIndex + 1) % phrases.length
      }
    })
    
    return () => {
      running = false
      sleeper.cancel()
    }
  }, [phrases, startFull])

  return text
}

export const blink = (phrase: string, duration: number) => {
  const [text, setText] = useState(phrase)

  useEffect(() => {
    let showing = true

    const interval = setInterval(() => {
      setText(showing ? phrase : '')
      showing = !showing
    }, duration)
    return () => clearInterval(interval)
  }, [phrase, setText])

  return text
}

type SimpleTyperProps = {
  phrase: string
  delay: number
  awaitInView?: boolean
  onComplete?: () => void
} & SleepOptions

type SimpleTyperResponse = {
  ref: RefObject<HTMLSpanElement | HTMLDivElement | null>
  runningState: 'typing' | 'done'
}

export const useSimpleTyper = (props: SimpleTyperProps, deps?: DependencyList): SimpleTyperResponse => {
  const { phrase, onComplete } = props
  const ref = useRef<HTMLSpanElement | HTMLDivElement>(null)
  const [runningState, setRunningState] = useState<'typing' | 'done'>('typing')
  const sleeper = makeSleeper()
  const { sleep } = sleeper

  const handleComplete = useCallback(() => {
    setRunningState('done')
    onComplete?.()
  }, [...(deps ?? []), phrase])

  useEffect(() => {
    setRunningState('typing')
    const updateText = (text: string) => {
      if (ref.current) {
        ref.current.textContent = text
      }
    }
    sleeper.capture(async () => {
      if (props.awaitInView) {
        await sleeper.cancelable(waitForInViewCancelable(ref))
      }
      if (props.delay) await sleep(props.delay)
      await typeText(sleep, phrase, 'type', updateText, props)
      updateText(phrase)
      handleComplete()
    })
    return sleeper.cancel
  }, [...(deps ?? []), phrase, props.delay, handleComplete])

  return {
    ref,
    runningState,
  }
}


type ChatMessage = {
  role: 'user' | 'response'
  content: string
}

type ChatResponse = {
  id: string
  role: 'user' | 'response'
  content: string
  active: boolean
  thinking: boolean
}

type PromptTyperProps = {
  messages: ChatMessage[]
} & SleepOptions

type PromptTyperResponse = {
  messages: ChatResponse[]
  runningState: 'typing' | 'done'
}

export const usePromptTyper = (props: PromptTyperProps): PromptTyperResponse => {
  const sleeper = makeSleeper()
  const { sleep } = sleeper
  const [messages, setMessages] = useState<ChatResponse[]>([])
  const [runningState, setRunningState] = useState<'typing' | 'done'>('typing')

  useEffect(() => {
    sleeper.capture(async () => {
      setMessages([])
      setRunningState('typing')
      for (const message of props.messages) {
        setMessages((oldMessages) => {
          return [
            ...oldMessages.map(msg => ({ ...msg, active: false, thinking: false })),
            {
              id: `${oldMessages.length}`,
              role: message.role,
              content: '',
              active: true,
              thinking: true
            },
          ]
        })
        await sleep(message.role === 'response' ? 800 : 1000)
        await typeText(sleep, message.content, 'type', (text) => {
          setMessages((oldMessages) => {
            if (oldMessages.length === 0) return []
            return oldMessages.map((msg, i) => {
              if (i === oldMessages.length - 1) {
                return { ...msg, thinking: false, content: text }
              }
              return msg
            })
          })
        }, props)
      }
      setMessages((oldMessages) => oldMessages.map(msg => ({ ...msg, active: false, thinking: false })))
      setRunningState('done')
    })

    return sleeper.cancel
  }, [setMessages])

  return {
    messages,
    runningState,
  }
}

type AnimationState = 'transition-in' | 'transition-out' | 'hidden' | 'present'

type TextRotatorProps = {
  phrases: [string, ...string[]]
  duration?: { transition?: number, present?: number, hidden?: number }
}

type TextRotatorResponse = {
  text: string
  animationState: AnimationState
  targetShow: boolean
}

export const useTextRotator = (props: TextRotatorProps): TextRotatorResponse => {
  const { phrases, duration } = props
  const timing = {
    transition: duration?.transition ?? 200,
    present: duration?.present ?? 2500,
    hidden: duration?.hidden ?? 200,
  }
  const [text, setText] = useState(phrases[0])
  const [animationState, setAnimationState] = useState<AnimationState>('present')
  const sleeper = makeSleeper()
  const { sleep } = sleeper

  useEffect(() => {
    let first = true
    sleeper.capture(async () => {
      let i = 0
      while(true) {
        if (!first) {
          setText(phrases[i])
          setAnimationState('transition-in')
          await sleep(timing.transition)
          setAnimationState('present')
        }
        first = false
        await sleep(timing.present)
        setAnimationState('transition-out')
        await sleep(timing.transition)
        setAnimationState('hidden')
        await sleep(timing.hidden)
        i = (i + 1) % phrases.length
      }
    })
    
    return sleeper.cancel
  }, [phrases])

  return {
    text,
    animationState,
    targetShow: animationState === 'present' || animationState === 'transition-in',
  }
}
