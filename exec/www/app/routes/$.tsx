import type { MetaFunction, LoaderFunctionArgs } from '@remix-run/cloudflare';
import { buildMeta } from '~/util/buildMeta';
import { redirect } from '@remix-run/cloudflare';

export const loader = ({ request }: LoaderFunctionArgs) => {
  // redirect if http to https
  if (request.url.startsWith('http://') && !request.url.startsWith('http://localhost')) {
    return redirect(request.url.replace('http://', 'https://'))
  }
  const url = new URL(request.url)
  if (url.pathname.startsWith('/app') || url.pathname.includes('/org_') || url.pathname.includes('/brand_')) {
    const isLocal = request.url.startsWith('http://localhost')
    return redirect(isLocal ? `http://localhost:5560` : `https://app.chatrank.ai`)
  }
  return new Response(null, { status: 404 })
}

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "ChatRank",
    ogTitle: "ChatRank | Get your brand ranked by AI",
    description: "Tools to help you get your product ranked by AI tools",
    canonical: "https://chatrank.ai"
  });
};

export default function Index() {
  return (
    <div>Unknown page</div>
  );
}
