import { styled } from '@chatrank/styled'
import { magicColors } from '~/rocket-pack'
import { Form } from '@remix-run/react'
import type { SelectBlogAuthor } from '@chatrank/db'

const PageTitle = styled.h1('block text-5xl font-bold text-left pt-20')
const TitleByline = styled.p('block text-xl mb-4 text-left opacity-60')

const FormContainer = styled.div('max-w-2xl mx-auto py-8')
const FormSection = styled.div('mb-6')
const Label = styled.label('block text-sm font-medium text-gray-700 mb-2')
const Input = styled.input('w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500')
const SaveButton = styled.button('mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500')

interface BlogAuthorEditPageProps {
  author: SelectBlogAuthor
}

export const BlogAuthorEditPage = ({ author }: BlogAuthorEditPageProps) => {
  return (
    <FormContainer>
      <PageTitle style={magicColors.gradientBlack}>
        Edit Blog Author
      </PageTitle>
      <TitleByline>
        Last updated {new Date(author.updated ?? 0).toLocaleString()}
      </TitleByline>
      
      <Form method="post" action={`/admin/blog-authors/${author.id}`}>
        <FormSection>
          <Label htmlFor="name">Name</Label>
          <Input 
            type="text" 
            id="name" 
            name="name" 
            defaultValue={author.name ?? ''} 
            required 
          />
        </FormSection>

        <FormSection>
          <Label htmlFor="description">Description</Label>
          <Input 
            type="text" 
            id="description" 
            name="description" 
            defaultValue={author.description ?? ''} 
          />
        </FormSection>

        <FormSection>
          <Label htmlFor="imageUri">Image URI</Label>
          <Input 
            type="text" 
            id="imageUri" 
            name="imageUri" 
            defaultValue={author.imageUri ?? ''} 
          />
        </FormSection>

        <SaveButton type="submit">
          Save Changes
        </SaveButton>
      </Form>
    </FormContainer>
  )
}

export default BlogAuthorEditPage
