import type { DatabaseConnection } from '../db'
import { eq, and } from 'drizzle-orm';
import { rewardfulReferralsTable, SelectRewardfulReferral } from '../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade() {
    // do nothing
  },
  async loadByUserId(userId: string): Promise<SelectRewardfulReferral | null> {
    const [referral] = await conn.select()
      .from(rewardfulReferralsTable)
      .where(eq(rewardfulReferralsTable.userId, userId))
    return referral ?? null
  },
  async upsert(userId: string, referralId: string) {
    const existing = await conn.select()
      .from(rewardfulReferralsTable)
      .where(and(
        eq(rewardfulReferralsTable.userId, userId),
        eq(rewardfulReferralsTable.referralId, referralId)
      ))
    if (existing.length > 0) {
      return
    }
    const [res] = await conn.insert(rewardfulReferralsTable)
      .values({ userId, referralId })
      .returning()
    return res
  }
})
