import { PageLayout } from '@chatrank/ui-kit'
import { PromptsList } from '@/components/data/prompts/PromptsList'
import { useBrandAndOrganization } from '~/services/session/useSession'

export function PromptsHome() {
  const { brand } = useBrandAndOrganization()
  return (
    <PageLayout.Container>
      <PageLayout.PageHeader>
        <PageLayout.HeaderTop>
          <PageLayout.HeaderTitleContainer>
            <PageLayout.TitleContainer>
              <PageLayout.Title>Prompts</PageLayout.Title>
            </PageLayout.TitleContainer>
            <PageLayout.Description>
              {`Manage and analyze ${brand.name}'s ChatRank prompts.`}
            </PageLayout.Description>
          </PageLayout.HeaderTitleContainer>
        </PageLayout.HeaderTop>
      </PageLayout.PageHeader>
      <PromptsList />
    </PageLayout.Container>
  )
}