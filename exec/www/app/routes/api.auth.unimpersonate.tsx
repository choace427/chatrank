import type { LoaderFunctionArgs } from '@remix-run/cloudflare';
import { unimpersonate } from '~/controllers/auth/impersonate';


export const loader = async ({ context, request }: LoaderFunctionArgs) => {
  return unimpersonate(context, request)
};

