import type { MetaFunction, ActionFunctionArgs } from '@remix-run/cloudflare';
import { redirect, Outlet } from '@remix-run/react';
import { buildMeta } from '~/util/buildMeta';
import { loadServerContext } from '@chatrank/api';

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "Admin • Checker",
  });
};

export default function Index() {
  return (
    <Outlet />
  );
}
