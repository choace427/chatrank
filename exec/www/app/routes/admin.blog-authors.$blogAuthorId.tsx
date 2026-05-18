import type { LoaderFunctionArgs, MetaFunction, ActionFunctionArgs } from '@remix-run/cloudflare'
import { useLoaderData, redirect } from '@remix-run/react'
import { loadServerContext } from '@chatrank/api'
import { BlogAuthorEditPage } from '~/pages/admin/blog-authors/BlogAuthorEditPage'
import { buildMeta } from '~/util/buildMeta';

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "Admin • Blog Author",
  });
};

export const loader = async ({ context, params, request }: LoaderFunctionArgs) => {
  const ctx = await loadServerContext(context, request)
  const author = await ctx.services.readDb.blogAuthors.load(params.blogAuthorId!)
  return { author }
}

export const action = async ({ context, params, request }: ActionFunctionArgs) => {
  const ctx = await loadServerContext(context, request)
  const formData = await request.formData()
  
  if (request.method === 'POST') {
    const name = formData.get('name')?.toString() || ''
    const description = formData.get('description')?.toString()
    const imageUri = formData.get('imageUri')?.toString()

    await ctx.services.db.blogAuthors.update(params.blogAuthorId!, {
      name,
      description,
      imageUri,
    })

    return redirect(`/admin/blog-authors`)
  }
  
  return null
}

export default function BlogAuthorEdit() {
  const { author } = useLoaderData<typeof loader>()
  return <BlogAuthorEditPage author={author} />
}
