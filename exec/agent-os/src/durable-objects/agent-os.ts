import { DurableObject } from "cloudflare:workers";
import { DurableObjectState } from "@cloudflare/workers-types";
import type { MessageType, agent } from '@chatrank/interface'
import { PromptRankingReportBrain } from '../brains/PromptRankingReportBrain'
import type { Env } from '~/context/env'

export class AgentOS extends DurableObject {
  connections: Map<WebSocket, WebSocket>
  private brain: PromptRankingReportBrain
  private id: string | null = null

	constructor(ctx: DurableObjectState, env: Env) {
		super(ctx, env)
    this.connections = new Map()
    this.brain = new PromptRankingReportBrain(ctx)
	}

  static create(env: Env): [string, DurableObjectStub<AgentOS>] {
    const randomId = crypto.randomUUID();
    const cls = env.AGENT_OS;
    const id = cls.idFromName(randomId);
    const instance = cls.get(id);
    if (!instance) {
      throw new Error('AgentOS not found');
    }
    return [randomId, instance]
  }

  async setId(id: string) {
    this.id = id
  }

  async fetch(request: Request): Promise<Response> {
    const webSocketPair = new WebSocketPair();
    const [client, server] = Object.values(webSocketPair);

    this.ctx.acceptWebSocket(server);

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  async sendMessageToClient(message: MessageType<agent.PromptRankingReportAPI['ServerToClient']>) {
    return this.brain.sendMessageToClient(message)
  }
 
  async webSocketMessage(ws: WebSocket, message: ArrayBuffer | string) {
    const parsed = JSON.parse(message.toString()) as MessageType<agent.PromptRankingReportAPI['ClientToServer']>
    if (this.id === null) {
      for (const client of this.connections.keys()) {
        client.send(JSON.stringify(parsed))
      }
      return
    }
    const env = this.env as Env
    switch (parsed.key) {
      case 'GenerateReport':        
        env.PROMPT_RANKING_REPORT_RUNNER.create({
          params: {
            durableObjectId: this.id,
            params: parsed.value.params
          },
        })
        break
    }
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string, wasClean: boolean) {
    // If the client closes the connection, the runtime will invoke the webSocketClose() handler.
    ws.close(code, "Durable Object is closing WebSocket")
  }
}
