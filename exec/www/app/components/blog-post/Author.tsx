import { styled } from '@chatrank/styled'
import { Slash } from 'iconoir-react'
import type { BlogAuthorList } from '~/controllers/blogs/useBlogAuthors'

const Container = styled.article('flex flex-row items-center gap-2')
const Avatar = styled.img('w-4 h-4 rounded-sm object-cover ')
const AvatarPlaceholder = styled.div('text-orange-700 bg-orange-200 text-lg font-bold w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center')
const ImageWrapper = styled.div('rounded-sm overflow-hidden flex items-center justify-center')
const Name = styled.div('text-md')
const Bio = styled.div('text-md text-gray-500')

const formatNamePlaceholder = (name?: string | null) => {
  return name
    ?.split(' ')
    .map((word) => word[0])
    .join('') ?? ''
}

export interface BlogAuthorProps {
  author: BlogAuthorList[number] | undefined
}

export const BlogAuthor = ({ author }: BlogAuthorProps) => {
  return (
    <Container>
      <Name>{author?.name ?? 'Unknown Author'}</Name>
      <ImageWrapper>
        {author?.imageUri && <Avatar src={author?.imageUri} />}
        {!author?.imageUri && <AvatarPlaceholder>{formatNamePlaceholder(author?.name)}</AvatarPlaceholder>}
      </ImageWrapper>
      <Slash className='w-4 h-4 text-gray-500' />
      <Bio>{author?.description ?? 'Contributor'}</Bio>
    </Container>
  )
}