import { useLiveQuery } from 'dexie-react-hooks'
import { db, type BudgetCategory, type PotId, DEFAULT_CATEGORIES } from '../db/db'

export function useCategories() {
  const categories = useLiveQuery(
    () => db.categories.orderBy('order').toArray(),
    []
  ) ?? []

  async function updateCategory(id: string, updates: Partial<BudgetCategory>) {
    await db.categories.update(id, updates)
  }

  async function addCategory(data: Omit<BudgetCategory, 'budget'> & { budget?: number }) {
    const maxOrder = categories.reduce((max, c) => Math.max(max, c.order), -1)
    // Generate a unique ID
    const id = 'cat_' + Date.now()
    await db.categories.put({
      id,
      name: data.name,
      emoji: data.emoji,
      budget: data.budget ?? 0,
      potTarget: data.potTarget,
      order: data.order ?? maxOrder + 1,
    })
    return id
  }

  async function deleteCategory(id: string) {
    // Don't allow deleting below 1 category
    if (categories.length <= 1) return
    await db.categories.delete(id)
  }

  async function reorderCategories(orderedIds: string[]) {
    for (let i = 0; i < orderedIds.length; i++) {
      await db.categories.update(orderedIds[i], { order: i })
    }
  }

  async function resetToDefaults() {
    await db.categories.clear()
    for (const cat of DEFAULT_CATEGORIES) {
      await db.categories.put(cat)
    }
  }

  const getCategoryName = (id: string): string => {
    return categories.find(c => c.id === id)?.name ?? id
  }

  const getCategoryEmoji = (id: string): string => {
    return categories.find(c => c.id === id)?.emoji ?? '📌'
  }

  const getCategoryPotTarget = (id: string): PotId => {
    return categories.find(c => c.id === id)?.potTarget ?? 'savings'
  }

  const totalBudget = categories.reduce((sum, c) => sum + c.budget, 0)

  return {
    categories,
    updateCategory,
    addCategory,
    deleteCategory,
    reorderCategories,
    resetToDefaults,
    getCategoryName,
    getCategoryEmoji,
    getCategoryPotTarget,
    totalBudget,
  }
}
