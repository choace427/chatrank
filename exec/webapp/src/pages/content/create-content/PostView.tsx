import { PageLayout } from '@chatrank/ui-kit'
import { post } from './post-view/post-editor/mock'
import { PostEditor } from './post-view/post-editor/PostEditor'
import { useBrandAndOrganization } from '@/services/session/useSession'

export const PostView = () => {
  const { brandId } = useBrandAndOrganization()
  return (
    <PageLayout.Container>
      <PageLayout.PageHeader>
        <PageLayout.HeaderTop>
          <PageLayout.HeaderTitleContainer>
            <PageLayout.BackButton to={`/b/${brandId}/posts`}>
              Back to Create Content
            </PageLayout.BackButton>
          </PageLayout.HeaderTitleContainer>
        </PageLayout.HeaderTop>
      </PageLayout.PageHeader>
      <PostEditor post={post} />
    </PageLayout.Container>
  )
}
