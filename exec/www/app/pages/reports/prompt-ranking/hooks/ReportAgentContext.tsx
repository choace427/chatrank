import { useEffect, useRef, useState } from 'react'
import { create } from 'zustand'

import type { agent, MessageType } from '@chatrank/interface'
import { useClientConfig } from '~/services/auth/useSession'
import { useBrandName, useModel, usePrompt, useCompetitorBrand } from './userReportInputs'
import type { PromptRankingReportDataResolved } from '@chatrank/prompts'

export type LoadingPromptRankingReport = Partial<PromptRankingReportDataResolved>

type ReportDataStore = {
  data: LoadingPromptRankingReport
  firstLoadCompleted: boolean
  setFirstLoadComplete: (completed: boolean) => void
  loadData: (data: LoadingPromptRankingReport) => void
  resetData: () => void
  resetKeys: (keys: (keyof PromptRankingReportDataResolved)[]) => void
}

const useReportDataStore = create<ReportDataStore>()((set) => ({
  data: {},
  firstLoadCompleted: false,
  setFirstLoadComplete(completed: boolean) {
    set((prev) => ({ ...prev, firstLoadCompleted: completed }))
  },
  loadData: (data) => set((prev) => ({ data: { ...prev.data, ...data } })),
  resetData: () => set({ data: {} }),
  resetKeys(keys: (keyof PromptRankingReportDataResolved)[]) {
    set((prev) => {
      const data = { ...prev.data }
      for (const key of keys) {
        delete data[key]
      }
      return { data }
    })
  },
}))

export const useReportData = <Key extends keyof PromptRankingReportDataResolved>(
  key: Key
) => {
  return useReportDataStore((state) => state.data[key]) as PromptRankingReportDataResolved[Key] | undefined
}

export const useReportDataAll = () => {
  return useReportDataStore((state) => state.data) as PromptRankingReportDataResolved
}

export const useReportFirstLoadCompleted = () => {
  return useReportDataStore((state) => state.firstLoadCompleted)
}

enum WebSocketState {
  Connected = 0,
  AwaitingReconnect = 1,
  Connecting = 2
}

const baseReconnectDelay = 200
const maxReconnectDelay = 10_000
const reconnectDelayMultiplier = 1.5
const makeJitter = () => randFromRange(0.8, 1.2)

const randFromRange = (min: number, max: number) => min + Math.random() * (max - min)

type Listener<R> = (message: MessageType<agent.PromptRankingReportAPI['ServerToClient']>) => R

class ReportAgent {
  private ws: WebSocket
  private reconnectDelay = baseReconnectDelay
  private wsState: WebSocketState = WebSocketState.Connecting
  private sendBuffer: string[] = []
  private listeners: Listener<void>[] = []
  get state() {
    return this.wsState
  }
  constructor(private url: string) {
    this.url = url.replace(/\/$/, '') + '/reports/prompt-ranking'

    this.ws = new WebSocket(this.url)
    this.attachCallbacks()
  }

  private attachCallbacks() {
    this.ws.onopen = this.handleConnection.bind(this)
    this.ws.onmessage = this.handleMessage.bind(this)
    this.ws.onclose = this.handleClose.bind(this)
  }

  private handleConnection() {
    console.log('[AgentOS] Connected to report agent')
    this.reconnectDelay = baseReconnectDelay
    this.wsState = WebSocketState.Connected

    for (const message of this.sendBuffer) {
      this.ws.send(message)
    }
    this.sendBuffer = []
  }

  private handleClose() {
    console.log('[AgentOS] Disconnected from report agent')
    this.wsState = WebSocketState.AwaitingReconnect

    setTimeout(() => {
      console.log('[AgentOS] Attempting to reconnect', this.state)
      if (this.state !== WebSocketState.AwaitingReconnect) return
      this.ws = new WebSocket(this.url)
      this.wsState = WebSocketState.Connecting
      this.attachCallbacks()
      this.reconnectDelay = Math.min(this.reconnectDelay * reconnectDelayMultiplier, maxReconnectDelay)
    }, this.reconnectDelay * makeJitter())
  }

  private handleMessage(e: MessageEvent) {
    for (const listener of this.listeners) {
      listener(JSON.parse(e.data))
    }
  }

  public onMessage(listener: Listener<void>): () => void {
    this.listeners.push(listener)
    return () => {
      this.listeners.splice(this.listeners.indexOf(listener), 1)
    }
  }

  public once(listener: Listener<boolean>): () => void {
    const cb = (message: MessageType<agent.PromptRankingReportAPI['ServerToClient']>) => {
      if (listener(message)) {
        unsubscribe()
      }
    }
    const unsubscribe = this.onMessage(cb)
    return unsubscribe
  }

  public send(message: MessageType<agent.PromptRankingReportAPI['ClientToServer']>) {
    if (this.wsState === WebSocketState.Connected) {
      console.log('[AgentOS] sending', message)
      this.ws.send(JSON.stringify(message))
    } else {
      console.log('[AgentOS] buffering', message)
      this.sendBuffer.push(JSON.stringify(message))
    }
  }

  public waitForNextMessage(lambda: (message: MessageType<agent.PromptRankingReportAPI['ServerToClient']>) => boolean): Promise<MessageType<agent.PromptRankingReportAPI['ServerToClient']>> {
    return new Promise<MessageType<agent.PromptRankingReportAPI['ServerToClient']>>((resolve) => {
      const cb = (message: MessageType<agent.PromptRankingReportAPI['ServerToClient']>) => {
        if (lambda(message)) {
          resolve(message)
          unsubscribe()
        }
      }
      const unsubscribe = this.onMessage(cb)
    })
  }
}

type ReportAgentContextProps = {
  children: React.ReactNode
  overrides?: {
    brandName?: string
    prompt?: string
    model?: string
  },
}

export const ReportAgentContext = ({ children, overrides = {} }: ReportAgentContextProps) => {
  const { AgentOsUrl } = useClientConfig() 
  const agent = useRef<ReportAgent | null>(null)
  const complete = useRef<boolean>(false)
  const lastHeartbeat = useRef<number>(Date.now())
  const [heartbeatReset, setHeartbeatReset] = useState(Math.random())
  const brandNameDefault = useBrandName()
  const promptDefault = usePrompt()
  const modelDefault = useModel()
  const brandName = overrides.brandName ?? brandNameDefault
  const prompt = overrides.prompt ?? promptDefault
  const model = overrides.model ?? modelDefault
  const [competitorBrand] = useCompetitorBrand()
  const diffTracker = useRef<Record<string, string | null>>({})

  const reportDataStore = useReportDataStore()

  useEffect(() => {
    const interval = setInterval(() => {
      if (complete.current) return
      if (Date.now() - lastHeartbeat.current > 2_000) {
        agent.current = null
        setHeartbeatReset(Math.random())
        console.log('[AgentOS] disconnected from agent, reconnecting...')
      }
    }, 5_000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!brandName) {
      return
    }

    agent.current = new ReportAgent(AgentOsUrl)
    complete.current = false

    const toReset: (keyof PromptRankingReportDataResolved)[] = []
    if (diffTracker.current?.brandName !== brandName) {
      reportDataStore.resetData()
    } else {
      if (diffTracker.current?.prompt !== prompt) toReset.push('qualitySimilarity', 'whyNoRanked')
      if (diffTracker.current?.model !== model) toReset.push('alternateModelPromptRankings')
      if (diffTracker.current?.competitorBrand !== competitorBrand) toReset.push('qualitySimilarity')
      reportDataStore.resetKeys(toReset)
    }

    diffTracker.current = {
      brandName,
      prompt,
      model,
      competitorBrand,
    }

    const startReport = async () => {
      agent.current?.send({
        key: 'GenerateReport',
        value: {
          params: {
            brand: brandName,
            prompt,
            model,
            competitorBrands: competitorBrand ? [competitorBrand] : [],
          },
        },
      })
    }

    startReport()

    return agent.current?.onMessage((message) => {
      if (message.key === 'Heartbeat') {
        lastHeartbeat.current = Date.now()
      }
      if (message.key === 'ReportComplete') {
        reportDataStore.setFirstLoadComplete(true)
        complete.current = true
      }
      if (message.key === 'ReportDataLoaded') {
        console.log(`[AgentOS] Report data key loaded ${Object.keys(message.value.updates).join(', ')}`, message.value.updates)
        reportDataStore.loadData(message.value.updates)
      }
      if (message.key === 'ReportRateLimited') {
        const searchParams = new URLSearchParams(window.location.search)
        const path = window.location.pathname
        searchParams.set('rateLimited', 'true')
        window.location.href = `${path}?${searchParams.toString()}`
      }
    })

  }, [AgentOsUrl, brandName, prompt, model, competitorBrand, heartbeatReset])

  return (
    <>
      {children}
    </>
  )
}