import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSettings } from '../hooks/useSettings'
import { useCategories } from '../hooks/useCategories'
import { formatCurrency } from '../utils/currency'

const CAT_COLORS = ['#1976D2', '#00897B', '#FB8C00', '#7C3AED', '#E53935', '#43A047', '#8E24AA', '#00ACC1']

export default function BudgetPage() {
  const { t } = useTranslation()
  const { settings, updateSettings } = useSettings()
  const { categories, updateCategory } = useCategories()

  const [salary, setSalary] = useState(settings.monthlySalary)
  const [budgets, setBudgets] = useState<Record<string, number>>({})
  const [saved, setSaved] = useState(false)

  // Initialize budgets from categories
  const budgetsInitialized = Object.keys(budgets).length > 0
  if (!budgetsInitialized && categories.length > 0) {
    const initial: Record<string, number> = {}
    for (const cat of categories) {
      initial[cat.id] = cat.budget
    }
    setBudgets(initial)
  }

  const totalAllocated = Object.values(budgets).reduce((s, v) => s + v, 0)
  const remaining = salary - totalAllocated

  const handleSalaryChange = (value: number) => {
    setSalary(Math.max(0, value))
    setSaved(false)
  }

  const handleBudgetChange = (catId: string, value: number) => {
    setBudgets((prev) => ({ ...prev, [catId]: Math.max(0, value) }))
    setSaved(false)
  }

  const handleSave = async () => {
    await updateSettings({ monthlySalary: salary })
    for (const catId of Object.keys(budgets)) {
      await updateCategory(catId, { budget: budgets[catId] })
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div className="space-y-4 pb-4">
      <h2 className="text-xl font-bold text-primary-900">{t('budget.title')}</h2>

      {/* Salary Input */}
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <label className="text-xs text-gray-400">{t('budget.monthlySalary')}</label>
        <div className="flex items-center gap-1 mt-1">
          <span className="text-2xl font-bold text-primary-500">
            {formatCurrency(1, settings.currency)[0]}
          </span>
          <input
            type="number"
            value={salary || ''}
            onChange={(e) => handleSalaryChange(parseFloat(e.target.value) || 0)}
            placeholder="0"
            className="text-3xl font-bold text-primary-900 font-mono w-full outline-none placeholder:text-gray-300"
          />
        </div>
      </div>

      {/* Dynamic Category Budgets */}
      <div className="space-y-3">
        {categories.map((cat, idx) => {
          const val = budgets[cat.id] ?? cat.budget
          const pct = salary > 0 ? (val / salary) * 100 : 0
          const color = CAT_COLORS[idx % CAT_COLORS.length]

          return (
            <div key={cat.id} className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xl">{cat.emoji}</span>
                <div className="flex-1">
                  <span className="text-sm font-medium text-gray-700">{cat.name}</span>
                  <span className="text-[11px] text-gray-400 ml-2">
                    → {cat.potTarget === 'savings' ? t('pots.savings.name') : t('pots.leisure.name')}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-gray-400">{formatCurrency(1, settings.currency)[0]}</span>
                  <input
                    type="number"
                    value={val || ''}
                    onChange={(e) => handleBudgetChange(cat.id, parseFloat(e.target.value) || 0)}
                    placeholder="0"
                    className="text-lg font-bold font-mono w-24 text-right outline-none text-gray-900 placeholder:text-gray-300"
                  />
                </div>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: color }}
                />
              </div>
              <p className="text-[11px] text-gray-400 mt-1">{pct.toFixed(0)}%</p>
            </div>
          )
        })}
      </div>

      {/* Summary */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-gray-500">{t('budget.allocated')}</span>
          <span className={`font-medium font-mono ${totalAllocated > salary ? 'text-red-500' : 'text-gray-700'}`}>
            {formatCurrency(totalAllocated, settings.currency)}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">{t('budget.remaining')}</span>
          <span className={`font-medium font-mono ${totalAllocated > salary ? 'text-red-500' : 'text-green-600'}`}>
            {formatCurrency(Math.max(0, remaining), settings.currency)}
          </span>
        </div>
        {totalAllocated > salary && (
          <p className="text-xs text-red-500 mt-2">{t('budget.overAllocated')}</p>
        )}
      </div>

      <button
        onClick={handleSave}
        className={`w-full rounded-xl py-3.5 font-medium text-base transition-all active:scale-95 ${
          saved ? 'bg-green-500 text-white' : 'bg-primary-700 text-white shadow-md shadow-primary-200'
        }`}
      >
        {saved ? t('budget.saved') : t('budget.save')}
      </button>
    </div>
  )
}
