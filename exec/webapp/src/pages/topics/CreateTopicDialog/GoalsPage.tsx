import { useMemo, useState, useCallback, useRef } from 'react'
import { Dialog, RadioGroup } from "radix-ui"
import { Check } from 'iconoir-react'
import clsx from 'clsx'
import { Button } from '@chatrank/ui-kit'
import { type Focus, focuses } from './focuses'
import { type Result, submit } from './submit'
import { useParams } from 'react-router'

type GoalsPageProps = {
  onSubmit: (data: Promise<Result>) => void
}

export const GoalsPage = (props: GoalsPageProps) => {
  const { brandId } = useParams()
  if (!brandId) {
    throw new Error('Brand ID is required to render goals page')
  }
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [selectedFocusId, setSelectedFocusId] = useState<undefined | string>(undefined)
  const [formData, setFormData] = useState<Record<string, string>>({})
  const selectedFocus = useMemo<Focus | undefined>(() => {
    return focuses.find(f => f.id === selectedFocusId)
  }, [selectedFocusId])
  const handleSelectFocus = useCallback((id: string) => {
    setSelectedFocusId(id)
    setTimeout(() => {
      if (scrollContainerRef.current) {
        // scroll to the bottom of the scroll container
        scrollContainerRef.current.scrollTo({
          top: scrollContainerRef.current.scrollHeight,
          behavior: 'smooth',
        })
      }
    }, 100)    
  }, [])

  return (
    <form
      className="flex flex-col grow shrink h-full"
      onSubmit={(e) => {
        e.preventDefault()
        if (!selectedFocus) return
        props.onSubmit(submit(brandId, formData, selectedFocus))
      }}
    >
      <div className="px-6 pt-6">
        <Dialog.Title className="text-xl font-semibold text-gray-900 mb-2">
          Create New Topic
        </Dialog.Title>
        <Dialog.Description className="text-sm text-gray-600 mb-4">
          Create a new topic to track AI mentions and analyze sentiment.
        </Dialog.Description>
      </div>

      <div className="px-6 pb-6 space-y-6 overflow-y-auto grow shrink" ref={scrollContainerRef}>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            What is the purpose of this topic?
          </label>
          <RadioGroup.Root
            className="grid grid-cols-2 gap-2"
            value={selectedFocusId}
            onValueChange={handleSelectFocus}
          >
            {focuses.map((focus) => {
              const active = selectedFocusId === focus.id
              const FocusIcon = focus.icon
              return (
                <RadioGroup.Item
                  key={focus.id}
                  value={focus.id}
                  className={clsx(
                    "relative flex flex-col p-6 cursor-pointer rounded-xl border transition-all",
                    "hover:shadow-sm hover:border-orange-200",
                    active 
                      ? "border-orange-500 bg-orange-50/50 ring-1 ring-orange-500" 
                      : "border-gray-200"
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div className={clsx(
                      "p-2 rounded-lg",
                      active ? "bg-orange-100" : "bg-gray-100"
                    )}>
                      <FocusIcon className={clsx(
                        "w-5 h-5",
                        active ? "text-orange-600" : "text-gray-600"
                      )} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className={clsx(
                          "font-medium truncate",
                          active ? "text-orange-900" : "text-gray-900"
                        )}>
                          {focus.title}
                        </span>
                        <div className={clsx(
                          "w-5 h-5 rounded-full shrink-0 flex items-center justify-center border-2 transition-colors",
                          active 
                            ? "bg-orange-500 border-orange-500" 
                            : "bg-transparent border-transparent"
                        )}>
                          {active && <Check className="w-3 h-3 text-white" />}
                        </div>
                      </div>
                      <p className={clsx(
                        "text-sm line-clamp-2 text-left",
                        active ? "text-orange-700" : "text-gray-600"
                      )}>
                        {focus.description}
                      </p>
                    </div>
                  </div>
                </RadioGroup.Item>
              )
            })}
          </RadioGroup.Root>
        </div>

        {selectedFocus && selectedFocus.form.map((item, idx) => {
          const InputComponent = item.kind
          return (
            <div className="space-y-1.5" key={item.id}>
              <label className="block text-sm font-medium text-gray-700" htmlFor={item.id}>
                {item.label}
              </label>
              <InputComponent 
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
                id={item.id}
                autoFocus={idx === 0}
                placeholder={item.placeholder}
                autoComplete="off"
                value={formData[item.id] || ''}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    [item.id]: e.target.value
                  })
                }}
              />
            </div>
          )
        })}
      </div>

      <div className="p-6 pt-0">
        <div className="flex justify-end items-center gap-3">
          <Dialog.Close asChild>
            <Button variant="secondary">Cancel</Button>
          </Dialog.Close>
          <Button type="submit" variant="primary" disabled={!selectedFocusId}>Generate Prompts</Button>
        </div>
      </div>
    </form>
  )
}