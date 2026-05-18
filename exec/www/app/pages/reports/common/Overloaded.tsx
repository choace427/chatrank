import { VideoPlayer } from "~/components/legacy-marketing-site/VideoPlayer"

export const Overloaded = () => {
  return (
    <div className="min-h-dvh bg-white flex items-center justify-center px-4 overflow-y-auto">
      <div className="max-w-2xl w-full text-center space-y-8">
        {/* Fun animated icon */}
        <div className="flex justify-center pt-24">
          <div className="p-6 bg-orange-100 rounded-full text-5xl">
            🚀
          </div>
        </div>

        {/* Main message */}
        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight">
            <div className="text-orange-500">Whoa there!</div>
            <div>Too much ChatRank.</div>
          </h1>
          <p className="text-xl text-gray-600">
            Our servers are experiencing higher traffic than usual. We're working hard to keep up with all the excitement!
          </p>
        </div>

        {/* Fun message */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <VideoPlayer
            className="mt-2 mb-6"
            videoUrl='https://www.youtube.com/embed/7LtD3V1i9pw?si=G86NgiwsY6BidHsm&autoplay=1'
            placeholderImageUrl='/dplus-screenshot.png'
          />
          <p className="text-gray-500">
            While you wait, you can check out how it all works.<br />
            We'll be back faster than you can say "prompt optimization"!
          </p>
        </div>

        {/* Retry button */}
        <button 
          onClick={() => {
            const searchParams = new URLSearchParams(window.location.search)
            const path = window.location.pathname
            searchParams.delete('rateLimited')
            window.location.href = `${path}?${searchParams.toString()}`
          }} 
          className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-orange-500 hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-colors"
        >
          Try Again
        </button>
        <div className="pb-24">
          ❤️ From the ChatRank Team
        </div>
      </div>
    </div>
  )
}