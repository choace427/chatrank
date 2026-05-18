import { styled } from '@chatrank/styled'
import { useBlogAuthors } from '~/controllers/blogs/useBlogAuthors'
import { Form, Link } from '@remix-run/react';

const Title = styled.h1('block text-xl font-bold text-left pt-20 mb-8')
const NewAuthorForm = styled(Form)('')
const NewAuthorButton = styled.button('mb-8 px-4 py-2 border border-indigo-500 hover:bg-indigo-500 hover:text-white text-indigo-500 rounded-md')
const Table = styled.table('w-full border-collapse mb-2')
const TableHead = styled.th('border-b border-gray-400 text-left p-2')
const TableBody = styled.tbody('')
const TableRow = styled.tr('')
const TableCell = styled.td('p-2')
const TableCellLink = styled(Link)('hover:underline')
const Description = styled.div('text-sm text-gray-600 truncate')

export const BlogAuthorListSection = () => {
  const authors = useBlogAuthors()
  
  return (
    <>
      <Title>Blog Authors</Title>
      <NewAuthorForm method="post" action="/admin/blog-authors">
        <NewAuthorButton type="submit">New Author</NewAuthorButton>
      </NewAuthorForm>
      <Table>
        <thead>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Created</TableHead>
          </TableRow>
        </thead>
        <TableBody>
          {authors.map(author => (
            <TableRow key={author.id}>
              <TableCell>
                <TableCellLink to={`/admin/blog-authors/${author.id}`}>
                  {author.name ?? 'Unnamed Author'}
                </TableCellLink>
              </TableCell>
              <TableCell>
                <Description>
                  {author.description ?? ''}
                </Description>
              </TableCell>
              <TableCell>
                {new Date(author.created ?? 0).toLocaleString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  )
}

export default BlogAuthorListSection
