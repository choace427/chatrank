import { useEffect, useState } from "react"
import clsx from 'clsx'

import { useJumpToSection } from '~/pages/reports/prompt-ranking/hooks/useSections'

const isVisible = () => {
  return window.scrollY > 80
}

export const Header = () => {
  const [shouldShow, setshouldShow] = useState(false)
  const jump = useJumpToSection()
  useEffect(() => {
    const calculateShouldShow = () => {
      const shouldBeShowing = isVisible();
      if (shouldBeShowing !== shouldShow) {
        setshouldShow(shouldBeShowing);
      }
    }
    document.addEventListener("scroll", calculateShouldShow);
    calculateShouldShow();
  }, [shouldShow, setshouldShow])

  return (
    <div
      role="button"
      onClick={() => jump("top")}
      className={clsx(
        'max-lg:fixed left-0 w-screen top-0 h-12 lg:hidden bg-white flex items-center justify-center shadow z-10 transition-all duration-300 ease-in-out',
        { 'translate-y-0': shouldShow, '-translate-y-12 ': !shouldShow }
      )}
    >
      <h1 className="text-lg font-bold px-6">
        <span className="text-orange-500">Chat</span>
        <span>Rank</span>
        <span className="opacity-40">.ai</span>
      </h1>
    </div>
  )
}