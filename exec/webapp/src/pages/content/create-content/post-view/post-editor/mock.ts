export const post = {
  id: '1',
  title: 'Post 1',
  content: 'Content 1',
}

export type Post = typeof post

export const savePost = async (post: Omit<Post, 'id'>) => {
  return post
}