import { typer } from '@chatrank/ui-kit'

export type PreambleStepProps = {
  onComplete: () => void
}

export const PreambleStep = (props: PreambleStepProps) => {
  const { onComplete } = props 
  const t = typer.useSimpleTyper({ phrase: 'Let’s start by gathering information about existing content', delay: 100, onComplete })
  return (
    <span className="block" ref={t.ref} />
  )
}
