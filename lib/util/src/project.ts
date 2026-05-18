export const project = (value: number, domain: [number, number], range: [number, number]): number => (
  ((value - domain[0]) / (domain[1] - domain[0])) * (range[1] - range[0]) + range[0]
)

export const clamp = (value: number, min: number, max: number): number => (
  Math.min(Math.max(value, min), max)
)

export const clampProject = (value: number, domain: [number, number], range: [number, number]): number => (
  clamp(project(value, domain, range), range[0], range[1])
)
