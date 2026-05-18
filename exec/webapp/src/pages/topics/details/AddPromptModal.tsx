import { useRef, useState } from 'react'
import { Button} from '@chatrank/ui-kit'
import { Plus } from 'iconoir-react'
import { useTrpc } from '@/infra/trpc'
import { useBrandAndOrganization } from '@/services/session/useSession'

type Props = {
  topic: string
}
export const AddPromptModal = ({ topic }: Props) => {
  const { brand } = useBrandAndOrganization()
  const [inputValue, setInputValue] = useState('')
  const tprc = useTrpc()
  const createPompt = tprc.prompts.createPrompts.useMutation()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeDialog = () => {
    dialogRef.current?.close()
  }

  const openDialog = () => {
    setInputValue('')
    dialogRef.current?.showModal()
  }

  if (!brand) {
    return null
  }
  
  return (
    <>
      <Button
        variant="secondary"
        size="md"
        onClick={async () => {
          openDialog()
        }}
      >
        <Plus className="w-4 h-4" />
        Add Prompt
      </Button>
      <dialog
        className="ds-modal"
        ref={dialogRef}
        onClose={() => closeDialog()}
      >
        <div className="ds-modal-box">
          <fieldset className="ds-fieldset">
            <legend className="ds-fieldset-legend">Add Prompt</legend>
            <input type="text" className="ds-input" placeholder="Type here" value={inputValue} onChange={(e) => setInputValue(e.target.value)} />
          </fieldset>
          <div className="ds-modal-action">
            <form method="dialog" className="space-x-2">
              <button className="ds-btn">Close</button>
              <button
                className="ds-btn ds-btn-primary"
                type="submit"
                onClick={async (e) => {
                  e.preventDefault()
                  if (inputValue.trim() === '') return alert('Prompt cannot be empty')
                  await createPompt.mutateAsync({
                    brandId: brand.id,
                    dataFill: 'today',
                    prompts: [{
                      prompt: inputValue,
                      category: topic,
                      source: 'user',
                    }]
                  })
                  window.location.reload()
                }}
              >
                Add Prompt
              </button>
            </form>
          </div>
        </div>
      </dialog>
    </>
  )

}