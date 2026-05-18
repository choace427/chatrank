import { Animation } from '@chatrank/ui-kit'
export const LoadingPage = () => {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-6 min-h-[300px]">
      
      {/* Loading message */}
      <div className="flex flex-col items-center space-y-2 text-center">
        <h3 className="text-lg font-semibold text-gray-800">
          Analyzing Your Request
        </h3>
        <p className="text-sm text-gray-600 max-w-[280px] animate-pulse">
          Generating intelligent prompts tailored to your goals...
        </p>
      </div>
      <Animation.AiBlob className="size-48 mt-24" playing />
    </div>
  );
};