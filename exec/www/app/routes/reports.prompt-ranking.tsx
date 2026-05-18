import { useEffect } from 'react'
import { useSearchParams, useLoaderData } from '@remix-run/react';
import type { MetaFunction, LoaderFunctionArgs } from '@remix-run/cloudflare';
import { PromptRanking } from '~/pages/reports/prompt-ranking/PromptRanking'
import { Overloaded } from '~/pages/reports/common/Overloaded'
import { sendNewEmailNotifications } from '@chatrank/integrations'
import { buildMeta } from '~/util/buildMeta'
import { getEnv } from '@chatrank/api'
import { isAdmin, loadClientSession } from '~/services/auth/useSession'
import { ClientConfigProvider } from '~/services/auth/useSession'
import { toClientConfig } from '@chatrank/api/src/controllers/config/ClientConfig';

export const loader = async (args: LoaderFunctionArgs) => {
  const url = new URL(args.request.url);
  const env = getEnv(args.context)
  const brand = url.searchParams.get('brand');
  const email = url.searchParams.get('email');
  const rateLimited = url.searchParams.get('rateLimited') === 'true';
  const session = await loadClientSession(args.context, args.request)
  const didRunReportKey = `didRunReport:${encodeURIComponent(brand ?? 'brand')}`
  const didRunReport = await env.dependencies.workersCache.get(didRunReportKey)
  if (brand && url.hostname !== 'localhost' && !didRunReport && !isAdmin(session)) {
    await env.dependencies.workersCache.put(didRunReportKey, JSON.stringify({ ts: Date.now() }))
    const geoString = args.request.cf ? `${args.request.cf.city}, ${args.request.cf.country} (${args.request.cf.region})` : ''
    const link = `https://chatrank.ai/reports/prompt-ranking?brand=${encodeURIComponent(brand)}&skipTyper=true`
    await sendNewEmailNotifications(email ?? 'No email', brand, link, geoString, rateLimited).catch((e) => {
      console.log('Error sending email', email, brand)
    })
  }
  return {
    config: toClientConfig(env),
    rateLimited,
  }
}

export const meta: MetaFunction = (args) => {
  const search = new URLSearchParams(args.location.search);
  const brand = search.get('brand')
  const title = brand ? `ChatRank | ${brand} Prompt Ranking Report` : 'ChatRank | Prompt Ranking Report'
  const ogTitle = brand ? `${brand} - ChatRank Prompt Ranking Report` : 'ChatRank Prompt Ranking Report'
  return buildMeta({
    title,
    ogTitle,
    description: 'Use the FREE ChatRank Report to get insights on your brand\'s performance with ChatGPT and Google Search AI Answers.',
  })
};

export default function Index() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { config, rateLimited } = useLoaderData<typeof loader>()
  useEffect(() => {
    const email = searchParams.get('email')
    if (email) {
      setSearchParams((previous) => {
        const update = new URLSearchParams(previous)
        update.delete('email')
        return update
      })
    }
  }, [searchParams, setSearchParams])

  return (
    <ClientConfigProvider config={config}>
      {rateLimited ? <Overloaded /> : <PromptRanking />}
    </ClientConfigProvider>
  );
}
