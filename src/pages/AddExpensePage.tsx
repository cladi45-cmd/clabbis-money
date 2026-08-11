import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import { useSettings } from '../hooks/useSettings'
import { usePeriods } from '../hooks/usePeriods'
import { useTransactions } from '../hooks/useTransactions'
import { useCategories } from '../hooks/useCategories'
import { formatCurrency } from '../utils/currency'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function AddExpensePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { settings } = useSettings()
  const { activePeriod } = usePeriods()
  const { addTransaction } = useTransactions(activePeriod?.id)
  const { categories } = useCategories()

  const [amountStr, setAmountStr] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [date, setDate] = useState(new Date())
  const [saved, setSaved] = useState(false)

  const amount = parseFloat(amountStr) || 0

  const adjustDate = (days: number) => {
    const d = new Date(date)
    d.setDate(d.getDate() + days)
    if (d <= new Date()) setDate(d)
  }

  const handleSave = async () => {
    if (amount <= 0 || !category || !activePeriod) return
    await addTransaction({
      amount,
      category,
      note: note.trim(),
      date,
      periodId: activePeriod.id,
    })
    setSaved(true)
    setTimeout(() => navigate('/'), 500)
  }

  return (
    <div className="space-y-4 pb-4">
      <h2 className="text-xl font-bold text-primary-900">{t('addExpense.title')}</h2>

      {/* Amount Input */}
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <p className="text-xs text-gray-400 mb-2">{t('addExpense.amount')}</p>
        <div className="flex items-center gap-1">
          <span className="text-2xl font-bold text-primary-500">
            {formatCurrency(1, settings.currency)[0]}
          </span>
          <input
            type="number"
            inputMode="decimal"
            value={amountStr}
            onChange={(e) => setAmountStr(e.target.value)}
            placeholder="0"
            className="text-3xl font-bold font-mono text-primary-900 w-full outline-none placeholder:text-gray-300"
          />
        </div>
      </div>

      {/* Category Selector */}
      <div>
        <p className="text-xs text-gray-400 mb-2 px-1">{t('addExpense.category')}</p>
        <div className="grid grid-cols-2 gap-3">
          {categories.map((cat) => {
            const isSelected = category === cat.id
            return (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`bg-white rounded-2xl p-4 shadow-sm border-2 transition-all active:scale-95 ${
                  isSelected
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-transparent hover:border-gray-200'
                }`}
              >
                <span className="text-2xl mb-1 block">{cat.emoji}</span>
                <p className={`text-sm font-medium ${isSelected ? 'text-primary-700' : 'text-gray-600'}`}>
                  {cat.name}
                </p>
              </button>
            )
          })}
        </div>
      </div>

      {/* Save Button — directly below categories */}
      <button
        onClick={handleSave}
        disabled={amount <= 0 || !category}
        className={`w-full rounded-xl py-3.5 font-medium text-base transition-all active:scale-95 ${
          amount > 0 && category
            ? 'bg-primary-700 text-white shadow-md shadow-primary-200'
            : 'bg-gray-200 text-gray-400'
        } ${saved ? 'bg-green-500! text-white!' : ''}`}
      >
        {saved ? t('addExpense.saved') : t('addExpense.save')}
      </button>

      {/* Date Picker */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <p className="text-xs text-gray-400 mb-2">{t('addExpense.date')}</p>
        <div className="flex items-center justify-between">
          <button
            onClick={() => adjustDate(-1)}
            className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center active:scale-90 transition-transform"
          >
            <ChevronLeft size={20} className="text-gray-600" />
          </button>
          <span className="text-base font-medium text-gray-800">
            {format(date, 'yyyy/MM/dd')}
          </span>
          <button
            onClick={() => adjustDate(1)}
            disabled={date >= new Date()}
            className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center active:scale-90 transition-transform disabled:opacity-30"
          >
            <ChevronRight size={20} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Note Input */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t('addExpense.notePlaceholder')}
          className="w-full text-sm outline-none text-gray-700 placeholder:text-gray-400"
        />
      </div>
    </div>
  )
}
