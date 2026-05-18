export const Durations = {
  second: 1000,
  minute: 60 * 1000,
  hour: 60 * 60 * 1000,
  day: 24 * 60 * 60 * 1000,
  week: 7 * 24 * 60 * 60 * 1000,
}

export const formatDate = (dt: number) => {
  const d = new Date(dt)
  const year = `${d.getUTCFullYear()}`
  const month = `${d.getUTCMonth() + 1}`.padStart(2, '0')
  const day = `${d.getUTCDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const formatAgo = (dt: number) => {
  const d = new Date(dt)
  const diff = new Date().getTime() - d.getTime()
  const diffInSeconds = Math.floor(diff / 1000)

  const days = Math.floor(diffInSeconds / (60 * 60 * 24))
  if (days > 0) {
    return `${days} days ago`
  }

  const hours = Math.floor(diffInSeconds / (60 * 60))
  if (hours > 0) {
    return `${hours} hours ago`
  }

  const minutes = Math.floor(diffInSeconds / 60)
  if (minutes > 0) {
    return `${minutes} minutes ago`
  }

  return `${diffInSeconds} seconds ago`
}

export const startOfDay = (dt: number) => {
  const d = new Date(dt)
  return Date.UTC(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate()
  )
}

const dayOfWeek = (dt: number) => {
  return new Date(dt).getUTCDay()
}

export const weekFloor = (dt: number) => {
  const day = dayOfWeek(dt)
  return startOfDay(dt - (day * Durations.day))
}

export const monthFloor = (dt: number) => {
  const dayOfMonth = new Date(dt).getUTCDate()
  return startOfDay(dt - (dayOfMonth * Durations.day))
}

// https://developer.mozilla.org/en-US/docs/Web/HTML/Date_and_time_formats#week_strings
/** parse week string format, eg 2001-W37	 */
export const parseWeekString = (weekString: string): number => {
  const [year, weekRaw] = weekString.split('-')
  const week = weekRaw.substring(1)
  return weekFloor(new Date(parseInt(year), 0, 1).getTime() + ((parseInt(week) - 1) * Durations.week))
}

export const toWeekString = (dt: number): string => {
  const d = new Date(dt)
  const year = `${d.getUTCFullYear()}`
  const firstOfYear = new Date(parseInt(year), 0, 1).getTime()
  const week = Math.floor((d.getTime() - firstOfYear) / Durations.week) + 1
  return `${year}-W${week}`
}