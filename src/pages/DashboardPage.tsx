import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { db, initDB } from '../db/db'
import { useSettings } from '../hooks/useSettings'
import { usePeriods } from '../hooks/usePeriods'
import { useTransactions } from '../hooks/useTransactions'
import { usePots } from '../hooks/usePots'
import { useCategories } from '../hooks/useCategories'
import { formatCurrency } from '../utils/currency'
import { getRemainingDays, getPeriodLabel } from '../utils/period'
import ProgressBar from '../components/ProgressBar'
import ConfirmDialog from '../components/ConfirmDialog'
import { Plus } from 'lucide-react'

const BAR_COLORS = ['bg-primary-500', 'bg-teal-600', 'bg-orange-500', 'bg-purple-500', 'bg-red-500', 'bg-green-600', 'bg-indigo-500', 'bg-cyan-500']

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [ready, setReady] = useState(false)
  const [showCloseDialog, setShowCloseDialog] = useState(false)

  const { settings } = useSettings()
  const { categories } = useCategories()
  const { activePeriod, getOrCreateActivePeriod, createNewPeriod } = usePeriods()
  const { totalByCategory } = useTransactions(activePeriod?.id)
  const { savingsPot, leisurePot, depositToPot } = usePots()

  // Shared close-and-settle logic used by both auto-close and manual close
  const settlePeriod = async (period: typeof activePeriod) => {
    if (!period) return
    let savingsAmount = 0
    let leisureAmount = 0
    for (const cat of categories) {
      const remaining = Math.max(0, cat.budget - totalByCategory(cat.id))
      if (cat.potTarget === 'savings') savingsAmount += remaining
      else leisureAmount += remaining
    }
    if (savingsAmount > 0) await depositToPot('savings', savingsAmount, `${period.id} Settlement`)
    if (leisureAmount > 0) await depositToPot('leisure', leisureAmount, `${period.id} Settlement`)
    await db.periods.update(period.id, { status: 'closed', closedAt: new Date(), savingsTransfer: savingsAmount, leisureTransfer: leisureAmount })
    await createNewPeriod(settings.periodDays)
  }

  useEffect(() => {
    async function setup() {
      await initDB()
      const s = await db.settings.get(1)
      if (s && s.language !== i18n.language) {
        await i18n.changeLanguage(s.language)
      }
      // Check if current period expired — auto-close if so
      const active = await db.periods.where('status').equals('active').first()
      if (active && new Date() > new Date(active.endDate)) {
        await settlePeriod(active)
      }
      await getOrCreateActivePeriod(settings.periodDays)
      setReady(true)
    }
    setup()
  }, [settings.periodDays, getOrCreateActivePeriod, i18n])

  const handleClosePeriod = async () => {
    setShowCloseDialog(false)
    await settlePeriod(activePeriod)
  }

  if (!ready) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400 text-sm">{t('common.loading')}</p>
      </div>
    )
  }

  const remainingDays = activePeriod ? getRemainingDays(activePeriod.endDate) : 0
  const periodLabel = activePeriod ? getPeriodLabel(activePeriod.startDate, activePeriod.endDate, settings.language) : ''

  return (
    <div className="space-y-4 pb-4">
      {/* Period Banner */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-5 text-white shadow-lg shadow-primary-200">
        <p className="text-sm text-primary-100">{t('dashboard.currentPeriod')}</p>
        <p className="text-lg font-bold mt-0.5">{activePeriod?.id}</p>
        <p className="text-xs text-primary-200 mt-1">
          {periodLabel} · {t('dashboard.remainingDays', { days: remainingDays })}
        </p>
      </div>

      {/* Budget Cards */}
      <div className="space-y-3">
        {categories.map((cat, idx) => {
          const budget = cat.budget
          const spent = totalByCategory(cat.id)
          const barColor = BAR_COLORS[idx % BAR_COLORS.length]

          return (
            <div key={cat.id} className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xl">{cat.emoji}</span>
                <div className="flex-1">
                  <span className="text-sm font-medium text-gray-700">{cat.name}</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-gray-900 font-mono">
                    {formatCurrency(spent, settings.currency)}
                  </span>
                  <span className="text-xs text-gray-400 ml-1">
                    / {formatCurrency(budget, settings.currency)}
                  </span>
                </div>
              </div>
              <ProgressBar spent={spent} budget={budget} color={barColor} />
            </div>
          )
        })}
      </div>

      {/* Spending Trends */}
      {activePeriod && (() => {
        const totalBudget = categories.reduce((s, c) => s + c.budget, 0)
        const totalSpent = categories.reduce((s, c) => s + totalByCategory(c.id), 0)
        const periodDays = settings.periodDays
        const daysElapsed = periodDays - remainingDays || 1
        const dailyAvg = totalSpent / daysElapsed
        const projectedTotal = dailyAvg * periodDays

        return (
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <p className="text-xs text-gray-400 mb-3">{t('dashboard.trends')}</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] text-gray-400">{t('dashboard.dailyAvg')}</p>
                <p className="text-lg font-bold text-primary-900 font-mono">{formatCurrency(dailyAvg, settings.currency)}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-400">{t('dashboard.projectedTotal')}</p>
                <p className={`text-lg font-bold font-mono ${projectedTotal > totalBudget ? 'text-red-500' : 'text-primary-900'}`}>
                  {formatCurrency(projectedTotal, settings.currency)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-gray-400">{t('dashboard.spentSoFar')}</p>
                <p className="text-base font-bold text-gray-700 font-mono">{formatCurrency(totalSpent, settings.currency)}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-400">{t('dashboard.budgetLeft')}</p>
                <p className={`text-base font-bold font-mono ${totalBudget - projectedTotal < 0 ? 'text-red-500' : 'text-green-600'}`}>
                  {formatCurrency(Math.max(0, totalBudget - totalSpent), settings.currency)}
                </p>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Pots Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-gray-400">{t('pots.savings.name')}</p>
          <p className="text-lg font-bold text-savings font-mono mt-1">
            {formatCurrency(savingsPot?.balance ?? 0, settings.currency)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-gray-400">{t('pots.leisure.name')}</p>
          <p className="text-lg font-bold text-leisure font-mono mt-1">
            {formatCurrency(leisurePot?.balance ?? 0, settings.currency)}
          </p>
        </div>
      </div>

      {activePeriod && (
        <button
          onClick={() => setShowCloseDialog(true)}
          className="w-full bg-primary-700 text-white rounded-xl py-3.5 font-medium text-sm shadow-md shadow-primary-200 active:scale-95 transition-transform"
        >
          {t('dashboard.closePeriod')}
        </button>
      )}

      <button
        onClick={() => navigate('/add-expense')}
        className="fixed bottom-24 right-4 w-14 h-14 bg-primary-600 text-white rounded-2xl shadow-xl shadow-primary-300 flex items-center justify-center active:scale-90 transition-transform z-40"
      >
        <Plus size={28} />
      </button>

      <ConfirmDialog
        open={showCloseDialog}
        title={t('dashboard.closePeriod')}
        message={t('dashboard.closeConfirm')}
        confirmLabel={t('common.confirm')}
        cancelLabel={t('common.cancel')}
        onConfirm={handleClosePeriod}
        onCancel={() => setShowCloseDialog(false)}
      />
    </div>
  )
}
