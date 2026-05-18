import { UpdateFrequency } from "@chatrank/db"
import { formatDate } from "@chatrank/util"
import { monthFloor, weekFloor } from "@chatrank/util"

export const calculateUpdateFrequenciesToRun = (date: string) => {
  const updates: UpdateFrequency[] = ['daily']

  if (formatDate(monthFloor(Date.now())) === date) {
    updates.push('monthly')
  }
  if (formatDate(weekFloor(Date.now())) === date) {
    updates.push('weekly')
  }
  return updates
}
