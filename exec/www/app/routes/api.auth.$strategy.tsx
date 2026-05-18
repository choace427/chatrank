import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/cloudflare";
import { handleTokenResponse, handleRedirect, handleLocalLogin } from '~/controllers/auth'


export const loader = async (args: LoaderFunctionArgs) => {
  const { strategy } = args.params
  return handleTokenResponse(strategy, args.request, args.context)
}

export const action = async (args: ActionFunctionArgs) => {
  const { strategy } = args.params
  if (strategy === 'local') {
    return handleLocalLogin(strategy, args.request, args.context)
  }
  return handleRedirect(strategy, args.request, args.context)
};

