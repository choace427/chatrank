import clsx from 'clsx'
import { SiGooglegemini, SiOpenai } from '@icons-pack/react-simple-icons'

import { useModel, useSetModel } from '~/pages/reports/prompt-ranking/hooks/userReportInputs'

const models = [
  {
    name: 'OpenAI’s GPT-4o', Icon: SiOpenai, value: 'gpt-4',
    description: 'GPT-4o powers OpenAI’s ChatGPT for most customers.'
  },
  {
    name: 'Google Gemini', Icon: SiGooglegemini, value: 'gemini',
    description: 'Gemini powers Google Search Answers.',
  },
]

export const ModelSelector = () => {
  const selectedModel = useModel() ?? 'gpt-4'
  const setModel = useSetModel()
  return (
    <div>
      <h3 className="text-sm font-semibold mb-1 opacity-80">Select a Model</h3>
      <div className="grid md:grid-cols-2 gap-2">
        {models.map(model => (
          <div
            role="button"
            onClick={() => setModel(model.value)}
            className={clsx(
              'flex items-start gap-4 p-3 border rounded cursor-pointer group',
              {
                'border-indigo-500 bg-indigo-50 text-indigo-500': model.value === selectedModel,
                'border-gray-200 hover:bg-gray-100 text-gray-900 hover:border-gray-400': model.value !== selectedModel
              }
            )}
            key={model.value}
          >
            <input
              type="radio"
              name="model"
              id={model.value}
              value={model.value}
              className="sr-only"
              checked={model.value === selectedModel}
              onChange={(e) => {
                e.target.checked && setModel(model.value)
              }}
            />
            <model.Icon className="w-12 h-12" />
            <div className="grow-1 shrink-1">
              <label htmlFor={model.value} className="flex flex-row items-center gap-2 font-semibold">
                <span>{model.name}</span>
              </label>
              <p className="text-sm opacity-80">{model.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}