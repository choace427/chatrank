import { PageLayout, Card, Masonry, Heading, Text, Flex } from '@chatrank/ui-kit'
import { Expand } from 'iconoir-react'
import { useTrpc } from '@/infra/trpc'

import { useState } from 'react'
import { ContentFormatIcon } from './ContentFormatIcon'
import { TemplateSelectorDialog } from '../selector-dialog/TemplateSelectorDialog'
import { TemplateTitle } from '../common/TemplateTitle'

export const TemplatesHomePage = () => {
  const trpc = useTrpc()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null)
  const { data } = trpc.templates.searchTemplates.useQuery({ query: '' })
  const templates = data || []
  const openDialog = (id: string) => {
    setSelectedTemplateId(id)    
    setDialogOpen(true)
  }
  return (
    <PageLayout.Container>
      <PageLayout.PageHeader>
        <PageLayout.HeaderTop>
          <PageLayout.HeaderTitleContainer>
            <PageLayout.TitleContainer>
              <PageLayout.Title>Templates</PageLayout.Title>
            </PageLayout.TitleContainer>
            <PageLayout.Description>
              SEO optimized templates to get a start on generating content
            </PageLayout.Description>
          </PageLayout.HeaderTitleContainer>
        </PageLayout.HeaderTop>
      </PageLayout.PageHeader>
      <Masonry
        items={templates.map((template) => (
          <button key={template.id} onClick={() => openDialog(template.id)} className="w-full">
            <Card className="group cursor-pointer bg-base-100 hover:bg-base-200 hover:text-base-200-content transition-colors">
              <Flex direction="horizontal" className='p-4' gap="lg">
                <ContentFormatIcon format={template.contentFormats[0]} />
                <div className="space-y-2">
                  <Flex direction="horizontal" gap="md" className="items-start justify-between">
                    <Heading className="text-left mt-1 text-md" level={3}><TemplateTitle noColor>{template.name}</TemplateTitle></Heading>
                    <Expand strokeWidth={2} className="size-5 transition-opacity opacity-0 group-hover:opacity-100" />
                  </Flex>
                  <Text size="sm" className="text-left text-xd text-base-content/70">{template.description}</Text>
                </div>
              </Flex>
              {/* <Flex direction="horizontal" gap="md" className="items-center justify-start flex-wrap bg-base-200 p-4">
                <Tag>{template.contentPlacements.map(l => sentenceCase(l)).join(', ')}</Tag>
                <Tag>{template.contentFormats.map(l => sentenceCase(l)).join(', ')}</Tag>
                <Tag>{template.contentSourceTypes.map(l => sentenceCase(l)).join(', ')}</Tag>
              </Flex> */}
            </Card>
          </button>
        ))}
        itemKey={(index) => templates[index].id}
        columnCount={3}
        gap={12}
      />
      <TemplateSelectorDialog
        open={dialogOpen}
        setOpen={setDialogOpen}
        selectedTemplateId={selectedTemplateId}
        onSelect={setSelectedTemplateId}
      />
    </PageLayout.Container>
  )
}
