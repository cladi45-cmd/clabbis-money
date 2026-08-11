import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import type { PotId } from '../db/db'
import { useSettings } from '../hooks/useSettings'
import { usePots } from '../hooks/usePots'
import { useCategories } from '../hooks/useCategories'
import { formatCurrency } from '../utils/currency'
import { Shield, Gift, ArrowDown, ArrowUp } from 'lucide-react'

export default function PotsPage() {
  const { t } = useTranslation()
  const { settings } = useSettings()
  const { categories } = useCategories()
  const { savingsPot, leisurePot, savingsTransactions, leisureTransactions, withdrawFromPot } = usePots()

  const savingsCats = categories.filter(c => c.potTarget === 'savings')
  const leisureCats = categories.filter(c => c.potTarget === 'leisure')
  const savingsSource = savingsCats.length > 0 ? savingsCats.map(c => c.name).join(' + ') : t('pots.noCategories')
  const leisureSource = leisureCats.length > 0 ? leisureCats.map(c => c.name).join(' + ') : t('pots.noCategories')

  const [activePot, setActivePot] = useState<PotId | null>(null)
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [withdrawNote, setWithdrawNote] = useState('')
  const [withdrawSuccess, setWithdrawSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const openWithdraw = (potId: PotId) => {
    setActivePot(potId)
    setWithdrawAmount('')
    setWithdrawNote('')
    setErrorMsg('')
    setWithdrawSuccess(false)
  }

  const handleWithdraw = async () => {
    if (!activePot) return
    const amount = parseFloat(withdrawAmount)
    if (!amount || amount <= 0) return

    setErrorMsg('')
    try {
      await withdrawFromPot(activePot, amount, withdrawNote.trim() || undefined)
      setWithdrawSuccess(true)
      setTimeout(() => {
        setActivePot(null)
        setWithdrawSuccess(false)
        setWithdrawAmount('')
        setWithdrawNote('')
      }, 800)
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      setErrorMsg(msg === 'INSUFFICIENT_BALANCE' ? t('pots.withdraw.insufficient') : msg || t('pots.withdraw.insufficient'))
    }
  }

  const activeBalance = activePot === 'savings' ? savingsPot?.balance : leisurePot?.balance

  return (
    <div className="space-y-4 pb-4">
      <h2 className="text-xl font-bold text-primary-900">{t('pots.title')}</h2>

      {/* Savings Pot */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border-l-4 border-teal-600">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-teal-100 flex items-center justify-center">
            <Shield size={22} className="text-teal-700" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-800">{t('pots.savings.name')}</p>
            <p className="text-[11px] text-gray-400">{savingsSource}</p>
          </div>
        </div>
        <p className="text-3xl font-bold text-savings font-mono mt-2">
          {formatCurrency(savingsPot?.balance ?? 0, settings.currency)}
        </p>
        <button
          onClick={() => openWithdraw('savings')}
          disabled={(savingsPot?.balance ?? 0) <= 0}
          className="mt-4 w-full bg-teal-600 text-white rounded-xl py-3 font-medium text-sm active:scale-95 transition-transform disabled:opacity-40"
        >
          {t('pots.withdraw.button')}
        </button>
      </div>

      {/* Leisure Pot */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border-l-4 border-leisure">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
            <Gift size={22} className="text-leisure" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-800">{t('pots.leisure.name')}</p>
            <p className="text-[11px] text-gray-400">{leisureSource}</p>
          </div>
        </div>
        <p className="text-3xl font-bold text-leisure font-mono mt-2">
          {formatCurrency(leisurePot?.balance ?? 0, settings.currency)}
        </p>
        <button
          onClick={() => openWithdraw('leisure')}
          disabled={(leisurePot?.balance ?? 0) <= 0}
          className="mt-4 w-full bg-leisure text-white rounded-xl py-3 font-medium text-sm active:scale-95 transition-transform disabled:opacity-40"
        >
          {t('pots.withdraw.button')}
        </button>
      </div>

      {/* Withdraw Modal */}
      {activePot && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setActivePot(null)} />
          <div className="relative bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl p-6 w-full max-w-sm animate-scaleIn">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              {activePot === 'savings' ? t('pots.savings.name') : t('pots.leisure.name')} — {t('pots.withdraw.title')}
            </h3>

            <p className="text-xs text-gray-400 mb-1">
              {t('pots.withdraw.available')}: {formatCurrency(activeBalance ?? 0, settings.currency)}
            </p>

            <div className="flex items-center gap-1 mt-1 mb-4">
              <span className="text-2xl font-bold text-primary-700">{formatCurrency(1, settings.currency)[0]}</span>
              <input
                type="number"
                inputMode="decimal"
                value={withdrawAmount}
                onChange={(e) => { setWithdrawAmount(e.target.value); setErrorMsg('') }}
                placeholder="0"
                autoFocus
                className="text-3xl font-bold text-gray-900 font-mono w-full outline-none placeholder:text-gray-300"
              />
            </div>

            <input
              type="text"
              value={withdrawNote}
              onChange={(e) => setWithdrawNote(e.target.value)}
              placeholder={t('pots.withdraw.note')}
              className="w-full text-sm outline-none text-gray-700 placeholder:text-gray-400 mb-1 bg-gray-50 rounded-xl px-3 py-2"
            />

            {errorMsg && <p className="text-xs text-red-500 mt-2">{errorMsg}</p>}

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setActivePot(null)}
                className="flex-1 bg-gray-100 text-gray-700 rounded-xl py-2.5 font-medium text-sm active:scale-95 transition-transform"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleWithdraw}
                disabled={!parseFloat(withdrawAmount) || parseFloat(withdrawAmount) <= 0}
                className={`flex-1 rounded-xl py-2.5 font-medium text-sm text-white transition-all active:scale-95 ${
                  withdrawSuccess ? 'bg-green-500' : activePot === 'savings' ? 'bg-teal-600' : 'bg-leisure'
                }`}
              >
                {withdrawSuccess ? t('pots.withdraw.success') : t('pots.withdraw.confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Savings Transaction History */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
          <ArrowDown size={16} className="text-teal-600" />
          {t('pots.savings.history')}
        </h3>
        {savingsTransactions.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-4">{t('pots.savings.empty')}</p>
        ) : (
          <>
            <div className="space-y-2">
              {savingsTransactions.map((tx) => (
                <div key={tx.id} className="flex justify-between items-center py-1.5 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-xs text-gray-500">{tx.note}</p>
                    <p className="text-[11px] text-gray-400">{format(new Date(tx.date), 'yyyy/MM/dd')}</p>
                  </div>
                  <span className={`text-sm font-bold font-mono ${tx.amount > 0 ? 'text-teal-600' : 'text-red-500'}`}>
                    {tx.amount > 0 ? '+' : ''}{formatCurrency(tx.amount, settings.currency)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between pt-2 mt-2 border-t border-gray-100 text-xs">
              <span className="text-gray-400">{t('common.totalIn')}: <span className="text-teal-600 font-mono font-bold">{formatCurrency(savingsTransactions.filter(tx => tx.amount > 0).reduce((s, tx) => s + tx.amount, 0), settings.currency)}</span></span>
              <span className="text-gray-400">{t('common.totalOut')}: <span className="text-red-500 font-mono font-bold">{formatCurrency(savingsTransactions.filter(tx => tx.amount < 0).reduce((s, tx) => s + Math.abs(tx.amount), 0), settings.currency)}</span></span>
            </div>
          </>
        )}
      </div>

      {/* Leisure Transaction History */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
          <ArrowUp size={16} className="text-leisure" />
          {t('pots.leisure.history')}
        </h3>
        {leisureTransactions.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-4">{t('pots.leisure.empty')}</p>
        ) : (
          <>
            <div className="space-y-2">
              {leisureTransactions.map((tx) => (
                <div key={tx.id} className="flex justify-between items-center py-1.5 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-xs text-gray-500">{tx.note}</p>
                    <p className="text-[11px] text-gray-400">{format(new Date(tx.date), 'yyyy/MM/dd')}</p>
                  </div>
                  <span className={`text-sm font-bold font-mono ${tx.amount > 0 ? 'text-teal-600' : 'text-red-500'}`}>
                    {tx.amount > 0 ? '+' : ''}{formatCurrency(tx.amount, settings.currency)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between pt-2 mt-2 border-t border-gray-100 text-xs">
              <span className="text-gray-400">{t('common.totalIn')}: <span className="text-teal-600 font-mono font-bold">{formatCurrency(leisureTransactions.filter(tx => tx.amount > 0).reduce((s, tx) => s + tx.amount, 0), settings.currency)}</span></span>
              <span className="text-gray-400">{t('common.totalOut')}: <span className="text-red-500 font-mono font-bold">{formatCurrency(leisureTransactions.filter(tx => tx.amount < 0).reduce((s, tx) => s + Math.abs(tx.amount), 0), settings.currency)}</span></span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
