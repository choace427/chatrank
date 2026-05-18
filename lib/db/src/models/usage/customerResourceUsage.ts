import { inArray } from 'drizzle-orm'
import type { DatabaseConnection, CascadeTable } from '../../db'
import { 
  customerResourceUsageTable,
} from '../../schema'

export const connect = (conn: DatabaseConnection) => {
  return {
    cascade(tableDeleted: CascadeTable, ids: string[]) {
      // DO NOT DELETE USAGE FOR OTHER TYPES OF DELETIONS - we need to track this data
      // to ensure we don't lose usage data for deleted resources (eg deleted prompts)
      if (tableDeleted === 'organization') {
        conn.delete(customerResourceUsageTable).where(inArray(customerResourceUsageTable.organizationId, ids))
      }
    },
  }
}
