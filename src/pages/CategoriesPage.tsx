import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PotId } from '../db/db'
import { useCategories } from '../hooks/useCategories'
import { Plus, Trash2, Edit3, ArrowUp, ArrowDown } from 'lucide-react'

export default function CategoriesPage() {
  const { t } = useTranslation()
  const { categories, updateCategory, addCategory, deleteCategory, reorderCategories, resetToDefaults } = useCategories()

  const [editingId, setEditingId] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ name: '', emoji: '📌', potTarget: 'savings' as PotId })

  const startEdit = (id: string) => {
    const c = categories.find(x => x.id === id)
    if (!c) return
    setEditingId(id)
    setForm({ name: c.name, emoji: c.emoji, potTarget: c.potTarget })
    setAdding(false)
  }

  const startAdd = () => {
    setAdding(true)
    setEditingId(null)
    setForm({ name: '', emoji: '📌', potTarget: 'savings' })
  }

  const save = async () => {
    if (!form.name.trim()) return
    if (adding) {
      await addCategory({ name: form.name.trim(), emoji: form.emoji, potTarget: form.potTarget, order: categories.length })
    } else if (editingId) {
      await updateCategory(editingId, { name: form.name.trim(), emoji: form.emoji, potTarget: form.potTarget })
    }
    cancel()
  }

  const cancel = () => {
    setEditingId(null)
    setAdding(false)
  }

  const moveUp = async (idx: number) => {
    if (idx <= 0) return
    const ids = categories.map(c => c.id)
    ;[ids[idx - 1], ids[idx]] = [ids[idx], ids[idx - 1]]
    await reorderCategories(ids)
  }

  const moveDown = async (idx: number) => {
    if (idx >= categories.length - 1) return
    const ids = categories.map(c => c.id)
    ;[ids[idx], ids[idx + 1]] = [ids[idx + 1], ids[idx]]
    await reorderCategories(ids)
  }

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-primary-900">{t('settings.categories')}</h2>
        <div className="flex gap-2">
          <button onClick={startAdd} className="flex items-center gap-1 px-3 py-1.5 bg-primary-700 text-white rounded-lg text-xs font-medium">
            <Plus size={14} /> {t('settings.addCategory')}
          </button>
          <button onClick={resetToDefaults} className="px-3 py-1.5 bg-gray-100 text-gray-500 rounded-lg text-xs font-medium">
            ↺ {t('settings.resetCategories')}
          </button>
        </div>
      </div>

      {/* Form */}
      {(editingId || adding) && (
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))}
            placeholder={t('settings.catName')}
            className="w-full text-base outline-none bg-gray-50 rounded-xl px-4 py-3"
            autoFocus
          />
          <div className="flex gap-3">
            <div>
              <p className="text-[10px] text-gray-400 mb-1">Emoji</p>
              <div className="flex gap-1">
                {['🛡️','🍽️','✈️','📦','❤️','🎓','🚗','🏠','💊','🎮','📱','🐾'].map(e => (
                  <button key={e} onClick={() => setForm(p => ({ ...p, emoji: e }))}
                    className={`text-xl p-1 rounded ${form.emoji === e ? 'bg-blue-100 ring-1 ring-blue-400' : ''}`}
                  >{e}</button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setForm(p => ({ ...p, potTarget: 'savings' }))}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                form.potTarget === 'savings' ? 'bg-teal-100 text-teal-700 border border-teal-300' : 'bg-gray-50 text-gray-500'
              }`}
            >
              {t('pots.savings.name')}
            </button>
            <button
              onClick={() => setForm(p => ({ ...p, potTarget: 'leisure' }))}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                form.potTarget === 'leisure' ? 'bg-red-100 text-leisure border border-red-300' : 'bg-gray-50 text-gray-500'
              }`}
            >
              {t('pots.leisure.name')}
            </button>
          </div>
          <div className="flex gap-2">
            <button onClick={save} disabled={!form.name.trim()} className="flex-1 bg-primary-700 text-white rounded-xl py-2.5 font-medium text-sm disabled:opacity-40">
              {t('common.save')}
            </button>
            <button onClick={cancel} className="bg-gray-200 text-gray-600 rounded-xl px-4 py-2.5 text-sm">
              {t('common.cancel')}
            </button>
          </div>
        </div>
      )}

      {/* Category List */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {categories.map((cat, idx) => (
          <div key={cat.id} className="flex items-center gap-3 px-4 py-3 border-b border-gray-50 last:border-0">
            {/* Order buttons */}
            <div className="flex flex-col">
              <button onClick={() => moveUp(idx)} disabled={idx === 0} className="p-0.5 text-gray-300 hover:text-gray-500 disabled:opacity-20">
                <ArrowUp size={12} />
              </button>
              <button onClick={() => moveDown(idx)} disabled={idx === categories.length - 1} className="p-0.5 text-gray-300 hover:text-gray-500 disabled:opacity-20">
                <ArrowDown size={12} />
              </button>
            </div>

            <span className="text-2xl">{cat.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">{cat.name}</p>
              <p className="text-[10px] text-gray-400">
                {cat.potTarget === 'savings' ? t('pots.savings.name') : t('pots.leisure.name')}
              </p>
            </div>
            <button onClick={() => startEdit(cat.id)} className="p-2 text-gray-400 hover:text-primary-600">
              <Edit3 size={16} />
            </button>
            <button onClick={() => deleteCategory(cat.id)} disabled={categories.length <= 1}
              className="p-2 text-gray-400 hover:text-red-500 disabled:opacity-20">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
