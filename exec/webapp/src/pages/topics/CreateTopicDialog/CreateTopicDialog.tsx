import { useState } from 'react'
import { Dialog } from '@chatrank/ui-kit'
import { Suspense } from 'react'
import { Await } from 'react-router'

import { GoalsPage } from './GoalsPage'
import type { Result } from './submit'
import { LoadingPage } from './LoadingPage'
import { PromptsPage } from './PromptsPage'

type CreateTopicDialogProps = {
  trigger: React.ReactNode
}

// TODO - we need to check if plan can add more topics, otherwise upsell

export const CreateTopicDialog = (props: CreateTopicDialogProps) => {
  const { trigger } = props
  const [result, setResult] = useState<Promise<Result> | undefined>(undefined)

  return (
    <Dialog>
      <Dialog.Trigger asChild>
        {trigger}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content>
          {!result && <GoalsPage onSubmit={setResult} />}
          {result && (
            <Suspense fallback={<LoadingPage />}>
              <Await
                resolve={result}
              >
                {(data) => (
                  <PromptsPage
                    result={data}
                    onNavigateBack={() => setResult(undefined)}
                  />
                )}
              </Await>
            </Suspense>
          )}

          <Dialog.Close/>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  )
}