import { ClientSession } from './session';

export const isAdmin = (session: ClientSession): boolean => {
  return session.kind === 'user' && !!session.email?.includes('chatrank.ai')
}
