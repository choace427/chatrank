import { initTRPC } from '@trpc/server';
import { TPRCContext } from "../context" 

export const t = initTRPC.context<TPRCContext>().create();
