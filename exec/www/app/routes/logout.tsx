// sitemap: ignore
import type { LoaderFunction } from '@remix-run/cloudflare';
import { redirect } from '@remix-run/cloudflare';
import { session } from '~/services/auth';

export const loader: LoaderFunction = async ({ context }) => {
  return redirect('/', {
    headers: {
      ...await session.getDeleteCookieHeader(context)
    }
  });
}
