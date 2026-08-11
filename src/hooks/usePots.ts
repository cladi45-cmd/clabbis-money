import { useLiveQuery } from 'dexie-react-hooks'
import { db, type PotTransaction, type PotId } from '../db/db'

export function usePots() {
  const savingsPot = useLiveQuery(() => db.pots.get('savings'), [])
  const leisurePot = useLiveQuery(() => db.pots.get('leisure'), [])

  const savingsTransactions = useLiveQuery(
    () => db.potTransactions.where('potId').equals('savings').reverse().sortBy('date'),
    []
  ) ?? []

  const leisureTransactions = useLiveQuery(
    () => db.potTransactions.where('potId').equals('leisure').reverse().sortBy('date'),
    []
  ) ?? []

  async function depositToPot(potId: PotId, amount: number, note: string) {
    if (amount <= 0) return

    await db.transaction('rw', db.pots, db.potTransactions, async () => {
      const pot = await db.pots.get(potId)
      if (!pot) throw new Error('Pot not found')

      await db.pots.update(potId, { balance: pot.balance + amount })
      await db.potTransactions.add({
        potId,
        amount,
        type: 'settlement',
        date: new Date(),
        note,
      })
    })
  }

  async function withdrawFromPot(potId: PotId, amount: number, note?: string): Promise<void> {
    if (amount <= 0) throw new Error('Amount must be positive')

    const pot = await db.pots.get(potId)
    if (!pot) throw new Error('Pot not found')
    if (amount > pot.balance) throw new Error('INSUFFICIENT_BALANCE')

    await db.transaction('rw', db.pots, db.potTransactions, async () => {
      await db.pots.update(potId, { balance: pot.balance - amount })
      await db.potTransactions.add({
        potId,
        amount: -amount,
        type: 'withdrawal',
        date: new Date(),
        note: note || `${potId} withdrawal`,
      })
    })
  }

  return {
    savingsPot,
    leisurePot,
    savingsTransactions,
    leisureTransactions,
    depositToPot,
    withdrawFromPot,
  }
}
