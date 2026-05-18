import type { MetaFunction } from '@remix-run/cloudflare';
import { Outlet } from '@remix-run/react';
import { buildMeta } from '~/util/buildMeta';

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
