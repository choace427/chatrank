import { styled } from '@chatrank/styled'

const Input = styled.input('w-full px-10 outline-none border-none text-3xl font-medium mb-2')

export const PostTitle = () => {
  return (
    <Input
      placeholder="New post"
    />
  )
}
