import { Hono } from 'hono'
import { Env } from '~/context/env'
import { verifyAuthHeader } from '@chatrank/interface/agent/auth'
import { StripeSyncConsumer } from '~/consumers/stripe-sync/StripeSyncConsumer'

const router = new Hono()

router.get('/api/test', async (c) => {
	return c.json({ status: 'ok' })
})

router.use('/api/internal/*', async (c) => {
	const res = await verifyAuthHeader(c.req.raw.headers)
	if (!res.ok) {
		console.log('Unauthorized', res.reason)
		return c.json({ error: res.reason }, 401)
	}
})


router.get('/api/internal/status', async (c) => {
	return c.json({ status: 'ok' })
})

router.get('/api/debug/stripe-sync', async (c) => {
	await StripeSyncConsumer.triggerAll(c.env as Env)
	return c.json({ status: 'ok' })
})

export const apiRouter = router
	