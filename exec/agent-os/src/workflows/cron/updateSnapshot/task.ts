import { SelectBrand } from "@chatrank/db"
import type { Dependencies } from "~/context/dependencies"

type GenerateUpdateSnapshotTaskParams = {
  dependencies: Dependencies
  brand: SelectBrand
  date: string
}

export const generateUpdateSnapshotTask = (params: GenerateUpdateSnapshotTaskParams) => {
  return async () => {
    const { dependencies, brand, date } = params
    const { db: { db } } = dependencies

    const brandRefreshed = await db.brands.loadById(brand.id)
    // update currentSnapshotDate if the pipeline date is newer
    if (!brandRefreshed.currentSnapshotDate || brandRefreshed.currentSnapshotDate.localeCompare(date) < 0) {
      await db.brands.update(brand.id, {
        currentSnapshotDate: date,
      })
      await dependencies.webappCache.reloadBrand(brand.id)
    }
  }
}