import { DatabaseConnection } from '../../db'
import { connect as connectCustomerResourceUsage } from './customerResourceUsage'

/**
 * Connect to the usage models
 * 
 * @param conn Database connection
 * @returns Object containing all usage model functions
 */
export const connect = (conn: DatabaseConnection) => ({
  customerResourceUsage: connectCustomerResourceUsage(conn),
})