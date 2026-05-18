import { DatabaseConnection } from '../../db'
import { connect as connectPages } from './pages'
import { connect as connectSnapshots } from './snapshots'
import { connect as connectFacts } from './facts'
import { connect as connectValidations } from './validations'

/**
 * Connect to the scraper models
 * 
 * @param conn Database connection
 * @returns Object containing all scraper model functions
 */
export const connect = (conn: DatabaseConnection) => ({
  pages: connectPages(conn),
  snapshots: connectSnapshots(conn),
  facts: connectFacts(conn),
  validations: connectValidations(conn)
})