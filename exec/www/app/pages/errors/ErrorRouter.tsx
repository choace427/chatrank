import { NotFound } from './404'
import { UnknownError } from './UnknownError'
import {
  useRouteError,
} from "@remix-run/react";

export const ErrorRouter = () => {
  const error = useRouteError();

  if (!error || typeof error !== 'object') {
    return null
  }
  
  if ('status' in error && error.status === 404) {
    if('statusText' in error) {
      return <NotFound message={error.statusText as string}/>
    }
    return <NotFound />
  }

  return <UnknownError />
};