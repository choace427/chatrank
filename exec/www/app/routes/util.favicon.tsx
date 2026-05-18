// sitemap: ignore
import { LoaderFunctionArgs } from "@remix-run/cloudflare";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url).searchParams.get('url');

  if (!url) {
    throw new Response('Not Found', { status: 404 });
  }

  const faviconUrl = `https://icons.duckduckgo.com/ip3/${url}.ico`;
  
  try {
    const response = await fetch(faviconUrl);
    
    if (!response.ok) {
      throw new Response('Favicon not found', { status: 404 });
    }

    const headers = new Headers();
    headers.set('Content-Type', 'image/x-icon');
    headers.set('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours

    return new Response(response.body, {
      status: 200,
      headers
    });
  } catch (error) {
    throw new Response('Failed to fetch favicon', { status: 502 });
  }
}
