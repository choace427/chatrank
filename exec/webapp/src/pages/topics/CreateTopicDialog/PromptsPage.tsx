import { useState, useMemo } from 'react'
import { Dialog } from 'radix-ui'
import { Button } from '@chatrank/ui-kit'
import { Trash, Plus } from 'iconoir-react'
import type { Result } from './submit'
import { useBrandAndOrganization } from '@/services/session/useSession'
import { useTrpc } from '@/infra/trpc'

type PromptsPageProps = {
  result: Result
  onNavigateBack: () => void
}

export const PromptsPage = ({ result, onNavigateBack }: PromptsPageProps) => {
  const { brand } = useBrandAndOrganization()
  const tprc = useTrpc()
  const [topicName, setTopicName] = useState(result.topic)
  const [prompts, setPrompts] = useState([...result.prompts])
  const filteredPrompts = useMemo(() => prompts.filter(p => p.prompt.trim() !== ''), [prompts])
  const [newPrompt, setNewPrompt] = useState('')
  const handleDeletePrompt = (index: number) => {
    setPrompts((prev) => prev.filter((_, i) => i !== index))
  }
  const createItem = tprc.prompts.createPrompts.useMutation()
  const handleSave = async () => {
    await createItem.mutateAsync({
      brandId: brand.id,
      prompts: filteredPrompts.map(prompt => ({ prompt: prompt.prompt, category: topicName, source: 'topic-generator' })),
      dataFill: 'today'
    })
    window.location.href = `/b/${brand.id}/topics/${topicName}`
  }
  return (
    <div className="p-6 flex flex-col gap-4 h-full">
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-gray-700" htmlFor="topic">
          Topic
        </label>
        <input 
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
          id="topic"
          placeholder="Topic"
          autoComplete="off"
          value={topicName}
          onChange={(e) => {
            setTopicName(e.target.value)
          }}
        />
      </div>
      <div className="space-y-4 overflow-y-auto grow shrink">
        <label className="block text-sm font-medium text-gray-700">
          Prompts
        </label>
        <div className="overflow-y-auto space-y-2">
          <form
            className="group relative bg-gray-100 rounded-lg px-3 -mx-1 py-2 hover:bg-gray-100 transition-colors flex flex-row items-center justify-between"
            onSubmit={(e) => {
              e.preventDefault()
              setPrompts((prev) => [{ prompt: newPrompt, description: '' }, ...prev])
              setNewPrompt('')
            }}
          >
            <input
              className="w-full pr-8 bg-transparent focus:outline-none"
              type="text"
              placeholder="Add a prompt"
              autoComplete="off"
              value={newPrompt}
              onChange={(e) => {
                setNewPrompt(e.target.value)
              }}
            />
            <Button
              type="submit"
              aria-label="Add prompt"
              className="opacity-0 group-hover:opacity-100"
            >
              <Plus className="w-3.5 h-3.5" />
            </Button>
          </form>
          {prompts.map((prompt, index) => (
            <div 
              key={index} 
              className="group relative bg-gray-100 rounded-lg px-3 -mx-1 py-2 hover:bg-gray-100 transition-colors flex flex-row items-center justify-between"
            >
              <div className="pr-8">
                <div className="font-medium text-gray-900 text-sm">{prompt.prompt}</div>
                <div className="text-xs text-gray-600">{prompt.description}</div>
              </div>
              <Button
                onClick={() => handleDeletePrompt(index)}
                aria-label="Delete prompt"
                className="opacity-0 group-hover:opacity-100"
                variant="danger"
              >
                <Trash className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-end items-center gap-3">
        <Button variant="secondary" onClick={onNavigateBack}>Back</Button>
        <Dialog.Close asChild>
          <Button type="submit" variant="primary" disabled={filteredPrompts.length === 0 || topicName.length === 0} onClick={handleSave}>Save</Button>
        </Dialog.Close>
      </div>
    </div>
  )
}