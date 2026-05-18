import type { DurableObjectState } from "@cloudflare/workers-types";

import type { agent, MessageType } from "@chatrank/interface"

type Storage = {
  beep: 'boop'
}

export class PromptRankingReportBrain {
  constructor(
    private ctx: DurableObjectState
  ) {}
  private getStorageValue<Key extends keyof Storage>(key: Key): Promise<Storage[Key] | undefined> {
    return this.ctx.storage.get('storage') as Promise<Storage[Key] | undefined>
  }
  private setStorageValue<Key extends keyof Storage>(
    key: Key,
    value: Storage[Key]
  ): Promise<void> {
    return this.ctx.storage.put('storage', value)
  }

  public async sendMessageToClient(message: MessageType<agent.PromptRankingReportAPI['ServerToClient']>) {
    const clients = this.ctx.getWebSockets()
    for (const client of clients) {
      client.send(JSON.stringify(message))
    }
  }
}