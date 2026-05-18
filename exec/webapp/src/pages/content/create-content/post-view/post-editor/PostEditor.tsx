import { styled } from '@chatrank/styled'
import { Card, ClientOnly } from '@chatrank/ui-kit'

import { PostTitle } from './PostTitle'
import { RichTextEditor, LoadingEditor } from './RichTextEditor'
import type { Post } from './mock'

const PageCard = styled(Card)('pl-4 pr-8 py-8')
const PageLayout = styled.div('grid grid-cols-3 gap-4')
const EditorPanel = styled.div('col-span-2')
const Sidebar = styled.div('col-span-1')

type Props = {
  post?: Post | null
}

export const PostEditor = ({ post }: Props) => {
  return (
    <PageCard>
      <PageLayout>
        <EditorPanel>
          <PostTitle />
          <ClientOnly
            fallback={<LoadingEditor />}
          >
            <>
              {post && (
                <RichTextEditor />
              )}
              {!post && (
                <LoadingEditor />
              )}
            </>
          </ClientOnly>
        </EditorPanel>
        <Sidebar>
          <div>hi</div>
        </Sidebar>
      </PageLayout>
    </PageCard> 
  )
}
