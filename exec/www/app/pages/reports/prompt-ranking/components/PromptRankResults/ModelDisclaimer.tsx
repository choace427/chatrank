import { LightbulbIcon } from 'lucide-react'

export const ModelDisclaimer = () => {
  return (
    <a
      className='lg:mt-12 max-lg:mt-2 block rounded max-md:border border-gray-200 max-md:px-4 md:px-6 py-4 group'
      href="/login"
    >
      <div className="flex flex-row items-center justify-center mb-2">
        <div className="flex flex-row items-center justify-center rounded-full bg-yellow-200 group-hover:bg-yellow-300 w-12 h-12 transition-colors">
          <LightbulbIcon className="w-5 h-5 text-yellow-900" />
        </div>
      </div>
      <span className="opacity-80 group-hover:opacity-100 text-center block">
        {`Models are changing frequently, and you can change how your rank. If you’d like to see how you can, `}
        <span className="font-semibold group-hover:underline">create an account</span>
        {` to get started.`}
      </span>
    </a>
  )
}
