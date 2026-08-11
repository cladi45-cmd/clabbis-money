import Dexie, { type Table } from 'dexie'

// --- Type Definitions ---

export type Category = string // dynamic, user-defined category IDs
export type Language = 'en' | 'it' | 'zh'
export type Currency = 'CNY' | 'USD' | 'EUR'
export type PotId = 'savings' | 'leisure'

export interface BudgetCategory {
  id: string
  name: string              // display name
  emoji: string             // single emoji for the icon
  budget: number            // allocated budget amount
  potTarget: PotId          // which pot remaining funds go to
  order: number             // display order
}

export interface Settings {
  id: number
  monthlySalary: number
  periodDays: number
  language: Language
  currency: Currency
}

export interface Transaction {
  id?: number
  amount: number
  category: string          // references BudgetCategory.id
  note: string
  date: Date
  periodId: string
  createdAt: Date
}

export interface Period {
  id: string
  startDate: Date
  endDate: Date
  status: 'active' | 'closed'
  closedAt?: Date
  savingsTransfer: number
  leisureTransfer: number
}

export interface Pot {
  id: PotId
  balance: number
}

export interface PotTransaction {
  id?: number
  potId: PotId
  amount: number
  type: 'settlement' | 'withdrawal'
  date: Date
  note: string
}

// --- Currency Symbol Mapping ---

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  CNY: '¥',
  USD: '$',
  EUR: '€',
}

// --- Default Categories ---

export const DEFAULT_CATEGORIES: BudgetCategory[] = [
  { id: 'emergencies', name: '紧急预备金', emoji: '🛡️', budget: 0, potTarget: 'savings', order: 0 },
  { id: 'foodHome', name: '餐饮与居家', emoji: '🍽️', budget: 0, potTarget: 'savings', order: 1 },
  { id: 'vacations', name: '度假旅游', emoji: '✈️', budget: 0, potTarget: 'leisure', order: 2 },
  { id: 'miscellaneous', name: '杂项开销', emoji: '📦', budget: 0, potTarget: 'leisure', order: 3 },
]

// --- Database Class ---

class ClabbiDB extends Dexie {
  settings!: Table<Settings, number>
  transactions!: Table<Transaction, number>
  periods!: Table<Period, string>
  pots!: Table<Pot, PotId>
  potTransactions!: Table<PotTransaction, number>
  categories!: Table<BudgetCategory, string>

  constructor() {
    super('ClabbiMoneyDB')

    this.version(1).stores({
      settings: 'id',
      transactions: '++id, category, date, periodId',
      periods: 'id, status',
      pots: 'id',
      potTransactions: '++id, potId, date',
    })

    this.version(2).stores({
      settings: 'id',
      transactions: '++id, category, date, periodId',
      periods: 'id, status, startDate',
      pots: 'id',
      potTransactions: '++id, potId, date',
    })

    this.version(3).stores({
      settings: 'id',
      transactions: '++id, category, date, periodId',
      periods: 'id, status, startDate',
      pots: 'id',
      potTransactions: '++id, potId, date',
    })

    // v4: dynamic categories, remove fixed budget fields from settings
    this.version(4).stores({
      settings: 'id',
      transactions: '++id, category, date, periodId',
      periods: 'id, status, startDate',
      pots: 'id',
      potTransactions: '++id, potId, date',
      categories: 'id, order',
    })
  }
}

export const db = new ClabbiDB()

// --- Default Settings ---

export const DEFAULT_SETTINGS: Settings = {
  id: 1,
  monthlySalary: 0,
  periodDays: 30,
  language: 'zh',
  currency: 'CNY',
}

// --- Initialize Database ---

export async function initDB(): Promise<void> {
  try {
    const settings = await db.settings.get(1)
    if (!settings) {
      // First-time setup: populate defaults
      await db.settings.put(DEFAULT_SETTINGS)
      // Add default categories
      for (const cat of DEFAULT_CATEGORIES) {
        await db.categories.put(cat)
      }
    }

    // Ensure categories exist (migration from older versions)
    const catCount = await db.categories.count()
    if (catCount === 0) {
      for (const cat of DEFAULT_CATEGORIES) {
        await db.categories.put(cat)
      }
    }

    // Ensure pots exist
    const savingsPot = await db.pots.get('savings')
    if (!savingsPot) {
      await db.pots.put({ id: 'savings', balance: 0 })
    }

    const leisurePot = await db.pots.get('leisure')
    if (!leisurePot) {
      await db.pots.put({ id: 'leisure', balance: 0 })
    }
  } catch (err) {
    console.warn('DB init failed, resetting database:', err)
    await db.delete()
    await db.open()
    await db.settings.put(DEFAULT_SETTINGS)
    for (const cat of DEFAULT_CATEGORIES) {
      await db.categories.put(cat)
    }
    await db.pots.put({ id: 'savings', balance: 0 })
    await db.pots.put({ id: 'leisure', balance: 0 })
  }
}
