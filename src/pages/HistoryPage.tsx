import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import { useSettings } from '../hooks/useSettings'
import { usePeriods } from '../hooks/usePeriods'
import { useTransactions } from '../hooks/useTransactions'
import { useCategories } from '../hooks/useCategories'
import { formatCurrency } from '../utils/currency'
import { ChevronDown, ChevronUp } from 'lucide-react'

export default function HistoryPage() {
  const { t } = useTranslation()
  const { settings } = useSettings()
  const { categories } = useCategories()
  const { closedPeriods } = usePeriods()
  const { getTransactionsByPeriod } = useTransactions()

  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [periodTxns, setPeriodTxns] = useState<Record<string, Awaited<ReturnType<typeof getTransactionsByPeriod>>>({})
  const [loadingPeriod, setLoadingPeriod] = useState<string | null>(null)

  const handleToggle = async (periodId: string) => {
    if (expandedId === periodId) {
      setExpandedId(null)
      return
    }
    setExpandedId(periodId)
    if (!periodTxns[periodId]) {
      setLoadingPeriod(periodId)
      const txns = await getTransactionsByPeriod(periodId)
      setPeriodTxns((prev) => ({ ...prev, [periodId]: txns }))
      setLoadingPeriod(null)
    }
  }

  if (closedPeriods.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-primary-900">{t('history.title')}</h2>
        <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
          <p className="text-4xl mb-3">📋</p>
          <p className="text-gray-500 text-sm">{t('history.empty')}</p>
          <p className="text-gray-400 text-xs mt-1">{t('history.emptyHint')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 pb-4">
      <h2 className="text-xl font-bold text-primary-900">{t('history.title')}</h2>

      <div className="space-y-3">
        {closedPeriods.map((period) => {
          const isExpanded = expandedId === period.id
          const txns = periodTxns[period.id] ?? []
          const isLoading = loadingPeriod === period.id

          // Group transactions by category
          const catTotals = txns.reduce((acc, tx) => {
            acc[tx.category] = (acc[tx.category] || 0) + tx.amount
            return acc
          }, {} as Record<string, number>)

          return (
            <div key={period.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <button
                onClick={() => handleToggle(period.id)}
                className="w-full p-4 flex items-center justify-between text-left"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">{period.id}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    {format(new Date(period.startDate), 'MM/dd')} — {format(new Date(period.endDate), 'MM/dd')}
                    {period.closedAt && ` · ${t('period.closed')}: ${format(new Date(period.closedAt), 'MM/dd')}`}
                  </p>
                </div>
                {isExpanded ? (
                  <ChevronUp size={20} className="text-gray-400" />
                ) : (
                  <ChevronDown size={20} className="text-gray-400" />
                )}
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 border-t border-gray-50">
                  {isLoading ? (
                    <p className="text-xs text-gray-400 py-4 text-center">{t('common.loading')}</p>
                  ) : (
                    <>
                      {/* Category Breakdown */}
                      <div className="mt-3 space-y-2">
                        <p className="text-xs text-gray-400 mb-2">{t('history.categoriesSpent')}</p>
                        {categories.map((cat) => {
                          const spent = catTotals[cat.id] || 0
                          return (
                            <div key={cat.id} className="flex items-center justify-between py-1">
                              <div className="flex items-center gap-2">
                                <span>{cat.emoji}</span>
                                <span className="text-xs text-gray-600">{cat.name}</span>
                              </div>
                              <span className="text-xs font-mono font-medium text-gray-800">
                                {formatCurrency(spent, settings.currency)}
                              </span>
                            </div>
                          )
                        })}
                      </div>

                      {/* Settlement Info */}
                      <div className="mt-4 pt-3 border-t border-gray-100">
                        <p className="text-xs text-gray-400 mb-2">{t('history.settlement')}</p>
                        <div className="flex justify-between py-1">
                          <span className="text-xs text-gray-500">{t('history.transferredTo')} {t('pots.savings.name')}</span>
                          <span className="text-xs font-mono font-medium text-teal-600">
                            +{formatCurrency(period.savingsTransfer, settings.currency)}
                          </span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span className="text-xs text-gray-500">{t('history.transferredTo')} {t('pots.leisure.name')}</span>
                          <span className="text-xs font-mono font-medium text-leisure">
                            +{formatCurrency(period.leisureTransfer, settings.currency)}
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
