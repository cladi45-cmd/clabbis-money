import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Transaction, type Category } from '../db/db'

export function useTransactions(periodId?: string) {
  const transactions = useLiveQuery(
    () => {
      let query = db.transactions.orderBy('date').reverse()
      if (periodId) {
        query = query.filter((t) => t.periodId === periodId)
      }
      return query.toArray()
    },
    [periodId]
  ) ?? []

  const totalByCategory = (category: Category): number => {
    return transactions
      .filter((t) => t.category === category)
      .reduce((sum, t) => sum + t.amount, 0)
  }

  async function addTransaction(data: Omit<Transaction, 'id' | 'createdAt'>) {
    await db.transactions.add({
      ...data,
      createdAt: new Date(),
    })
  }

  async function deleteTransaction(id: number) {
    await db.transactions.delete(id)
  }

  async function getTransactionsByPeriod(pid: string) {
    return db.transactions.where('periodId').equals(pid).toArray()
  }

  return {
    transactions,
    totalByCategory,
    addTransaction,
    deleteTransaction,
    getTransactionsByPeriod,
  }
}
