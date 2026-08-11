import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import type { Transaction } from '../db/db'
import { db } from '../db/db'
import { useSettings } from '../hooks/useSettings'
import { usePeriods } from '../hooks/usePeriods'
import { useTransactions } from '../hooks/useTransactions'
import { useCategories } from '../hooks/useCategories'
import { formatCurrency } from '../utils/currency'
import ConfirmDialog from '../components/ConfirmDialog'
import { Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'

export default function TransactionsPage() {
  const { t } = useTranslation()
  const { settings } = useSettings()
  const { activePeriod } = usePeriods()
  const { categories } = useCategories()
  const { transactions, deleteTransaction } = useTransactions(activePeriod?.id)

  const [editingId, setEditingId] = useState<number | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)

  const [editAmount, setEditAmount] = useState('')
  const [editCategory, setEditCategory] = useState('')
  const [editNote, setEditNote] = useState('')
  const [editDate, setEditDate] = useState(new Date())

  const startEdit = (tx: Transaction) => {
    setEditingId(tx.id!)
    setEditAmount(String(tx.amount))
    setEditCategory(tx.category)
    setEditNote(tx.note || '')
    setEditDate(new Date(tx.date))
  }

  // Set initial edit category to first available if none
  if (editCategory === '' && categories.length > 0) {
    setEditCategory(categories[0].id)
  }

  const cancelEdit = () => setEditingId(null)

  const saveEdit = async () => {
    if (!editingId) return
    const amount = parseFloat(editAmount)
    if (!amount || amount <= 0) return

    await db.transactions.update(editingId, {
      amount,
      category: editCategory,
      note: editNote.trim(),
      date: editDate,
    })
    setEditingId(null)
  }

  const handleDelete = async () => {
    if (deleteId === null) return
    await deleteTransaction(deleteId)
    setDeleteId(null)
  }

  const adjustEditDate = (days: number) => {
    setEditDate((prev) => {
      const d = new Date(prev)
      d.setDate(d.getDate() + days)
      if (d <= new Date()) return d
      return prev
    })
  }

  if (!activePeriod) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-primary-900">{t('transactions.title')}</h2>
        <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
          <p className="text-gray-400 text-sm">{t('transactions.noPeriod')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 pb-4">
      <h2 className="text-xl font-bold text-primary-900">{t('transactions.title')}</h2>

      {/* Summary */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <p className="text-xs text-gray-400">{t('common.total')}</p>
        <p className="text-2xl font-bold text-primary-900 font-mono mt-1">
          {formatCurrency(
            transactions.reduce((s, tx) => s + tx.amount, 0),
            settings.currency
          )}
        </p>
      </div>

      {/* Transaction List */}
      {transactions.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
          <p className="text-4xl mb-3">📝</p>
          <p className="text-gray-400 text-sm">{t('transactions.empty')}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.map((tx) => {
            const isEditing = editingId === tx.id
            const cat = categories.find((c) => c.id === tx.category)

            if (isEditing) {
              return (
                <div key={tx.id} className="bg-white rounded-2xl p-4 shadow-sm border-2 border-primary-300">
                  {/* Edit Amount */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg font-bold text-primary-500">{formatCurrency(1, settings.currency)[0]}</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      className="text-xl font-bold font-mono w-full outline-none bg-gray-50 rounded-lg px-3 py-1.5"
                      autoFocus
                    />
                  </div>

                  {/* Edit Category */}
                  <div className="grid grid-cols-2 gap-1.5 mb-3">
                    {categories.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setEditCategory(c.id)}
                        className={`p-2 rounded-lg text-xs font-medium transition-colors ${
                          editCategory === c.id
                            ? 'bg-primary-100 text-primary-700 border border-primary-300'
                            : 'bg-gray-50 text-gray-500 border border-gray-100'
                        }`}
                      >
                        {c.emoji} {c.name}
                      </button>
                    ))}
                  </div>

                  {/* Edit Date */}
                  <div className="flex items-center justify-between mb-3 bg-gray-50 rounded-lg px-3 py-1.5">
                    <button onClick={() => adjustEditDate(-1)} className="p-1">
                      <ChevronLeft size={16} className="text-gray-500" />
                    </button>
                    <span className="text-sm font-medium">{format(editDate, 'yyyy/MM/dd')}</span>
                    <button onClick={() => adjustEditDate(1)} className="p-1">
                      <ChevronRight size={16} className="text-gray-500" />
                    </button>
                  </div>

                  {/* Edit Note */}
                  <input
                    type="text"
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder={t('addExpense.notePlaceholder')}
                    className="w-full text-sm outline-none bg-gray-50 rounded-lg px-3 py-1.5 mb-3"
                  />

                  {/* Save/Cancel */}
                  <div className="flex gap-2">
                    <button onClick={cancelEdit} className="flex-1 bg-gray-100 text-gray-700 rounded-lg py-2 text-sm font-medium">
                      {t('common.cancel')}
                    </button>
                    <button
                      onClick={saveEdit}
                      disabled={!parseFloat(editAmount)}
                      className="flex-1 bg-primary-700 text-white rounded-lg py-2 text-sm font-medium disabled:opacity-40"
                    >
                      {t('common.save')}
                    </button>
                  </div>
                </div>
              )
            }

            return (
              <div key={tx.id} className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3">
                <span className="text-xl">{cat?.emoji ?? '📌'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {tx.note || cat?.name || tx.category}
                  </p>
                  <p className="text-[11px] text-gray-400">{format(new Date(tx.date), 'yyyy/MM/dd')}</p>
                </div>
                <span className="text-sm font-bold text-gray-900 font-mono mr-1">
                  {formatCurrency(tx.amount, settings.currency)}
                </span>
                <button
                  onClick={() => startEdit(tx)}
                  className="p-2 text-gray-400 hover:text-primary-600 active:scale-90 transition-all"
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => setDeleteId(tx.id!)}
                  className="p-2 text-gray-400 hover:text-red-500 active:scale-90 transition-all"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteId !== null}
        title={t('transactions.deleteTitle')}
        message={t('transactions.deleteConfirm')}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}
