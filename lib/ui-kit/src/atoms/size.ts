const sizes = ['none', 'xs', 'sm', 'md', 'lg', 'xl', 'none'] as const
export type Size = (typeof sizes)[number]

export const increase = (size: Size, count: number) => {
  const oldIdx = sizes.indexOf(size)
  const idx = Math.min(sizes.length - 1, Math.max(0, oldIdx + count))
  return sizes[idx]
}

export const textSize = (size: Size) => ({
  'xs': 'text-xs',
  'sm': 'text-sm',
  'md': 'text-md',
  'lg': 'text-lg',
  'xl': 'text-xl',
  'none': ''
})[size]

export const gapXSize = (size: Size) => ({
  'xs': 'gap-x-0.5',
  'sm': 'gap-x-1',
  'md': 'gap-x-2',
  'lg': 'gap-x-4',
  'xl': 'gap-x-8',
  'none': 'gap-x-0'
})[size]

export const gapYSize = (size: Size) => ({
  'xs': 'gap-y-0.5',
  'sm': 'gap-y-1',
  'md': 'gap-y-2',
  'lg': 'gap-y-4',
  'xl': 'gap-y-8',
  'none': 'gap-y-0'
})[size]

export const paddingSize = (size: Size) => ({
  'xs': 'p-0.5',
  'sm': 'p-1',
  'md': 'p-2',
  'lg': 'p-4',
  'xl': 'p-8',
  'none': 'p-0'
})[size]

export const paddingXSize = (size: Size) => ({
  'xs': 'px-0.5',
  'sm': 'px-1',
  'md': 'px-2',
  'lg': 'px-4',
  'xl': 'px-8',
  'none': 'px-0'
})[size]


export const paddingYSize = (size: Size) => ({
  'xs': 'py-0.5',
  'sm': 'py-1',
  'md': 'py-2',
  'lg': 'py-4',
  'xl': 'py-8',
  'none': 'py-0'
})[size]
