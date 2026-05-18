import { styled } from '@chatrank/styled'
import { Eye, Plus, Xmark } from 'iconoir-react';
import { useBlog } from '~/controllers/blogs/useBlog'
import { useBlogAuthors } from '~/controllers/blogs/useBlogAuthors';
import { Form } from '@remix-run/react'
import { useEffect, useMemo, useState } from 'react'
import { BlogPost } from '~/components/blog-post/BlogPost'

const PageTitle = styled.h1('block text-5xl font-bold text-left mt-6 max-w-2xl mx-auto py-8')

const FormContainer = styled.div('max-w-2xl mx-auto py-8')
const FormSection = styled.div('mb-6')
const Label = styled.label('block text-sm font-medium text-gray-700 mb-2')
const Input = styled.input('w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500')
const SlugText = styled.code('w-full py-2 text-gray-400')
const SlugTextHighlight = styled.span('font-bold text-orange-500')
const Textarea = styled.textarea('w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[200px]')
const Select = styled.select('w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500')
const SaveButton = styled.button('mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500')
const PreviewContainer = styled.div('shadow-xl rounded-lg max-w-4xl mx-auto mb-12 px-4 pb-12 overflow-scroll h-[400px] border border-4 border-gray-600')
const PreviewLabel = styled.div('text-sm font-medium mb-3 max-w-4xl mx-auto flex flex-row gap-1 items-center justify-start')
const CloudinaryLink = styled.anchor('text-sm font-medium mb-3 max-w-4xl mx-auto flex flex-row gap-1 items-center justify-start')

const CategoryPills = styled.div('flex flex-row flex-wrap gap-1 items-center mb-3')
const CategoryPill = styled.button('px-2 py-1 bg-gray-200 text-gray-600 rounded-sm text-xs flex flex-row items-center gap-1 cursor-pointer')
const CategoryPlusButton = styled.button('px-2 py-1 bg-gray-200 text-gray-600 rounded-sm text-xs cursor-pointer')

type Blog = ReturnType<typeof useBlog>
type BlogField = keyof Blog

const generateSlug = (title: string) => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-') // replace special chars with "-"
    .replace(/\-+$/, '') // remove end dashes
    .replace(/^\-+/, '') // remove start dashes
}

export const BlogEditPage = () => {
  const blog = useBlog()
  const authors = useBlogAuthors()
  const [wipCategory, setWipCategory] = useState('')
  const [updatedBlog, setUpdatedBlog] = useState(() => ({ ...blog }))
  const currentAuthor = useMemo(() =>
    authors.find(author => author.id === updatedBlog.authorId),
    [authors, updatedBlog]
  )
  const slug = useMemo(() => {
    if (updatedBlog.title === blog.title) {
      return blog.slug
    }
    return generateSlug(updatedBlog.title)
  }, [updatedBlog.title, blog])
  useEffect(() => {
    if (!currentAuthor && authors.length > 0) {
      setUpdatedBlog(b => ({ ...b, authorId: authors[0].id }))
    }
  }, [currentAuthor, setUpdatedBlog, authors])

  const validation = useMemo(() => {
    const errors: string[] = []
    const requiredFields: BlogField[] = ['format', 'title', 'content', 'authorId', 'summary']
    if (updatedBlog.format === 'blog') {
      requiredFields.push('bannerImageUri')
    }
    for (const field of requiredFields) {
      if (!updatedBlog[field]) {
        errors.push(`${field} is required`)
      }
    }
    return errors
  }, [updatedBlog])

  return (
    <>
      <PageTitle>
        Edit Blog Post
      </PageTitle>
      <PreviewLabel>
        <Eye />
        Preview
      </PreviewLabel>
      <PreviewContainer>
        <BlogPost blog={updatedBlog} author={currentAuthor} inlineRender format={updatedBlog.format === 'guide' ? 'guide' : 'blog'} />
      </PreviewContainer>

      <FormContainer>
        <Form method="post" action={`/admin/blogs/${blog.id}`}>
          <FormSection>
            <Label htmlFor="title">Title</Label>
            <Input 
              type="text" 
              id="title" 
              name="title" 
              value={updatedBlog.title}
              onChange={e => setUpdatedBlog(b => ({ ...b, title: e.target.value }))}
              required 
            />
          </FormSection>

          <FormSection>
            <Label htmlFor="slug">Slug</Label>
            <input 
              type="hidden" 
              id="slug" 
              name="slug" 
              value={slug}
            />
            <SlugText>
              <span>{`https://chatrank.ai/${updatedBlog.format === 'guide' ? 'guides' : 'blog'}/`}</span>
              <SlugTextHighlight>
                {slug}
              </SlugTextHighlight>
            </SlugText>
          </FormSection>

          <FormSection>
            <Label htmlFor="summary">Summary</Label>
            <Textarea 
              id="summary" 
              name="summary" 
              value={updatedBlog.summary ?? ''}
              onChange={e => setUpdatedBlog(b => ({ ...b, summary: e.target.value }))}
            />
          </FormSection>

          <FormSection>
            <Label htmlFor="content">Content</Label>
            <Textarea 
              id="content" 
              name="content" 
              value={updatedBlog.content}
              onChange={e => setUpdatedBlog(b => ({ ...b, content: e.target.value }))}
            />
          </FormSection>

          <FormSection>
            <Label htmlFor="author">Author</Label>
            <Select 
              id="author" 
              name="author" 
              value={updatedBlog.authorId ?? ''}
              onChange={e => setUpdatedBlog(b => ({ ...b, authorId: e.target.value }))}
            >
              {authors.map(author => (
                <option key={author.id} value={author.id}>{author.name}</option>
              ))}
            </Select>
          </FormSection>

          <FormSection>
            <Label htmlFor="format">Format</Label>
            <Select 
              id="format" 
              name="format" 
              value={updatedBlog.format ?? 'blog'}
              onChange={e => setUpdatedBlog(b => ({ ...b, format: e.target.value }))}
            >
              <option value="blog">Blog</option>
              <option value="guide">Guide</option>
            </Select>
          </FormSection>

          <FormSection>
            <Label htmlFor="categories">Categories</Label>
            <CategoryPills>
              {updatedBlog.categories?.map((category, index) => (
                <CategoryPill
                  key={index}
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setUpdatedBlog(b => ({
                      ...b,
                      categories: b.categories?.filter((_, i) => i !== index) ?? []
                    }))
                  }}
                >
                  <Xmark />
                  {category}
                </CategoryPill>
              ))}
            </CategoryPills>
            <div className='flex flex-row gap-1 items-center'>
              <input 
                type="hidden" 
                id="categories" 
                name="categories"
                className="hidden"
                value={updatedBlog.categories?.join(',')}
              />
              <Input 
                type="text" 
                placeholder={updatedBlog.format === 'guide' ? 'User Onboarding' : 'Tech News'}
                value={wipCategory}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    setUpdatedBlog(b => ({ ...b, categories: [...(b.categories ?? []), wipCategory] }))
                    setWipCategory('')
                  }
                }}
                onChange={e => {
                  setWipCategory(e.target.value)
                }}
              />
              <CategoryPlusButton
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setUpdatedBlog(b => ({ ...b, categories: [...(b.categories ?? []), wipCategory] }))
                  setWipCategory('')
                }}
              >
                <Plus />
              </CategoryPlusButton>
            </div>
          </FormSection>

          <FormSection>
            <Label htmlFor="bannerImageUri">Banner Image URI</Label>
            <CloudinaryLink href="https://console.cloudinary.com/console/c-5a37392af587ec2b79ba8fb6adeafd/media_library/homepage" target="_blank" rel="noopener noreferrer">
              Upload a file to Cloudinary
            </CloudinaryLink>
            <Input 
              type="text" 
              id="bannerImageUri" 
              name="bannerImageUri" 
              value={updatedBlog.bannerImageUri ?? ''} 
              onChange={e => setUpdatedBlog(b => ({ ...b, bannerImageUri: e.target.value }))}
            />
          </FormSection>

          <FormSection>
            <Label htmlFor="status">Status</Label>
            <Select 
              id="status" 
              name="status" 
              value={updatedBlog.status ?? ''}
              onChange={e => setUpdatedBlog(b => ({ ...b, status: e.target.value }))}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </Select>
          </FormSection>

          {validation.length > 0 && (
            <div className="text-red-500">
              {validation.map((error, index) => (
                <p key={index}>{error}</p>
              ))}
            </div>
          )}

          <SaveButton type="submit" disabled={validation.length > 0}>
            Save Changes
          </SaveButton>
        </Form>
      </FormContainer>
    </>
  )
}

export default BlogEditPage