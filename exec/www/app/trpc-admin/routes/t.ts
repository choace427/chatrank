import { initTRPC } from '@trpc/server';
import { AppServerContext } from "@chatrank/api" 

export const t = initTRPC.context<AppServerContext>().create();
