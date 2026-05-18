import { AppLoadContext, redirect } from "@remix-run/cloudflare";
import { session } from '~/services/auth'

export const handleLogout = async (
  request: Request,
  context: AppLoadContext
) => {
  // Clear the session cookie
  return redirect('/', {
    headers: {
      ...await session.getDeleteCookieHeader(context),
    },
  });
}
