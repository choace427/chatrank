// Tailwind's default breakpoints
const TAILWIND_BREAKPOINTS: Record<string, number> = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
};

import { useEffect, useState } from 'react';

// Helper to get media query from Tailwind-style key
function getMediaQuery(key: string): string | null {
  // Handle max-[size]
  if (key.startsWith('max-')) {
    const size = key.slice(4);
    const px = TAILWIND_BREAKPOINTS[size];
    if (!px) return null;
    return `(max-width: ${px - 0.05}px)`; // Tailwind uses < breakpoint
  }
  // Handle [size]
  if (TAILWIND_BREAKPOINTS[key]) {
    return `(min-width: ${TAILWIND_BREAKPOINTS[key]}px)`;
  }
  return null;
}

/**
 * useBreakpoint - Check if current viewport matches a Tailwind-style breakpoint key
 * @param key Tailwind key (e.g. 'md', 'max-md', etc)
 * @returns true if matches, false otherwise
 */
export function useBreakpoint(key: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mq = getMediaQuery(key);
    if (!mq) {
      setMatches(false);
      return;
    }
    const media = window.matchMedia(mq);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [key]);

  return matches;
}