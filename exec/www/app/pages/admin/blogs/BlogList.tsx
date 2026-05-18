import { styled } from '@chatrank/styled'
import { useBlogList } from '~/controllers/blogs/useBlogList'
import { useBlogAuthors } from '~/controllers/blogs/useBlogAuthors'
import { Link, Form } from '@remix-run/react';

const Title = styled.h1('block text-xl font-bold text-left pt-20 mb-8')
const NewBlogForm = styled(Form)('')
const NewBlogButton = styled.button('mb-8 px-4 py-2 border border-indigo-500 hover:bg-indigo-500 hover:text-white text-indigo-500 rounded-md')
const Table = styled.table('w-full border-collapse mb-2')
const TableHead = styled.th('border-b border-gray-400 text-left p-2')
const TableBody = styled.tbody('')
const TableRow = styled.tr('')
const TableCell = styled.td('p-2')
const TableCellLink = styled(Link)('hover:underline')


export const BlogListSection = () => {
  const blogs = useBlogList()
  const authors = useBlogAuthors()
  return (
    <>
      <Title>Blogs</Title>
      <NewBlogForm method="post" action="/admin/blogs">
        <NewBlogButton type="submit">New Blog</NewBlogButton>
      </NewBlogForm>
      <Table>
        <TableHead>Blog</TableHead>
        <TableHead>Author</TableHead>
        <TableHead>Format</TableHead>
        <TableHead>Categories</TableHead>
        <TableBody>
          {blogs.map(blog => (
            <TableRow key={blog.id}>
              <TableCell>
                <TableCellLink to={`/admin/blogs/${blog.id}`}>{blog.title}</TableCellLink>
              </TableCell>
              <TableCell>{authors.find(author => author.id === blog.authorId)?.name}</TableCell>
              <TableCell>{blog.format}</TableCell>
              <TableCell>{new Date(blog.created ?? 0).toLocaleString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  )
}

export default BlogListSection