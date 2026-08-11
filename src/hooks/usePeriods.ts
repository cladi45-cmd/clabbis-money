import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Period } from '../db/db'
import { startOfDay, endOfDay, addDays, subDays } from 'date-fns'

export function usePeriods() {
  const periods = useLiveQuery(
    () => db.periods.orderBy('startDate').reverse().toArray(),
    []
  ) ?? []

  const activePeriod = periods.find((p) => p.status === 'active') ?? null
  const closedPeriods = periods.filter((p) => p.status === 'closed')

  /**
   * Calculate period range based on periodDays.
   * Each period is exactly `periodDays` days long.
   * If there's no prior period, start from today.
   */
  function getPeriodRange(periodDays: number): { startDate: Date; endDate: Date; id: string } {
    const now = new Date()
    const today = startOfDay(now)

    // Start date: today, end date: today + periodDays - 1
    const startDate = today
    const endDate = endOfDay(addDays(today, periodDays - 1))

    // Generate a unique ID based on the start date
    const id = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')}`

    return { startDate, endDate, id }
  }

  async function getOrCreateActivePeriod(periodDays: number): Promise<Period> {
    // Check if there's already an active period
    const existing = await db.periods.where('status').equals('active').first()
    if (existing) return existing

    // Create new period
    const { startDate, endDate, id } = getPeriodRange(periodDays)

    const newPeriod: Period = {
      id,
      startDate,
      endDate,
      status: 'active',
      savingsTransfer: 0,
      leisureTransfer: 0,
    }

    await db.periods.put(newPeriod)
    return newPeriod
  }

  async function closePeriod(periodId: string): Promise<Period> {
    const period = await db.periods.get(periodId)
    if (!period || period.status === 'closed') throw new Error('Period not found or already closed')

    period.status = 'closed'
    period.closedAt = new Date()
    await db.periods.put(period)
    return period
  }

  async function createNewPeriod(periodDays: number): Promise<Period> {
    const { startDate, endDate, id } = getPeriodRange(periodDays)

    const newPeriod: Period = {
      id,
      startDate,
      endDate,
      status: 'active',
      savingsTransfer: 0,
      leisureTransfer: 0,
    }

    await db.periods.put(newPeriod)
    return newPeriod
  }

  // Auto-close expired periods
  async function checkAndCloseExpired(periodDays: number): Promise<void> {
    const active = await db.periods.where('status').equals('active').first()
    if (!active) return

    const now = new Date()
    if (now > active.endDate) {
      // Period has expired — close it and create new
      await db.periods.update(active.id, {
        status: 'closed',
        closedAt: new Date(),
      })
      await createNewPeriod(periodDays)
    }
  }

  return {
    periods,
    activePeriod,
    closedPeriods,
    getOrCreateActivePeriod,
    closePeriod,
    createNewPeriod,
    getPeriodRange,
    checkAndCloseExpired,
  }
}
