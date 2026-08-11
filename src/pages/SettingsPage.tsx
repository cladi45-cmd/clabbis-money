import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { db, type Language, type Currency } from '../db/db'
import { persistLanguage } from '../i18n'
import { useRef } from 'react'
import { Layers, Download, Upload, HelpCircle } from 'lucide-react'
import { useSettings } from '../hooks/useSettings'
import ConfirmDialog from '../components/ConfirmDialog'
import { Globe, Banknote, CalendarDays, AlertTriangle } from 'lucide-react'

export default function SettingsPage() {
  const { t, i18n } = useTranslation()

  const LANGUAGES: { code: Language; label: string }[] = [
    { code: 'zh', label: t('settings.languageOptions.zh') },
    { code: 'en', label: t('settings.languageOptions.en') },
    { code: 'it', label: t('settings.languageOptions.it') },
  ]

  const CURRENCIES: { code: Currency; label: string }[] = [
    { code: 'CNY', label: t('settings.currencyOptions.CNY') },
    { code: 'USD', label: t('settings.currencyOptions.USD') },
    { code: 'EUR', label: t('settings.currencyOptions.EUR') },
  ]
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { settings, updateSettings } = useSettings()
  const [showResetDialog, setShowResetDialog] = useState(false)
  const [periodDaysInput, setPeriodDaysInput] = useState(settings.periodDays)

  const handleExport = async () => {
    const data = {
      version: 1, exportedAt: new Date().toISOString(),
      settings: await db.settings.toArray(),
      categories: await db.categories.toArray(),
      transactions: await db.transactions.toArray(),
      periods: await db.periods.toArray(),
      pots: await db.pots.toArray(),
      potTransactions: await db.potTransactions.toArray(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `clabbi-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click(); URL.revokeObjectURL(url)
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      await db.transaction('rw', [db.settings, db.categories, db.transactions, db.periods, db.pots, db.potTransactions], async () => {
        await db.settings.clear(); await db.categories.clear(); await db.transactions.clear()
        await db.periods.clear(); await db.pots.clear(); await db.potTransactions.clear()
        if (data.settings) await db.settings.bulkPut(data.settings)
        if (data.categories) await db.categories.bulkPut(data.categories)
        if (data.transactions) await db.transactions.bulkPut(data.transactions)
        if (data.periods) await db.periods.bulkPut(data.periods)
        if (data.pots) await db.pots.bulkPut(data.pots)
        if (data.potTransactions) await db.potTransactions.bulkPut(data.potTransactions)
      })
    } catch { alert('Invalid backup file'); return }
    if (fileInputRef.current) fileInputRef.current.value = ''
    window.location.reload()
  }

  const handleLanguageChange = async (lang: Language) => {
    await i18n.changeLanguage(lang)
    await persistLanguage(lang)
    await updateSettings({ language: lang })
  }

  const handleCurrencyChange = async (currency: Currency) => {
    await updateSettings({ currency })
  }

  const handlePeriodDaysSave = async () => {
    const days = Math.max(1, Math.min(365, periodDaysInput))
    setPeriodDaysInput(days)
    await updateSettings({ periodDays: days })
  }

  const handleReset = async () => {
    setShowResetDialog(false)
    // Clear all tables
    await db.transaction('rw', [db.settings, db.transactions, db.periods, db.pots, db.potTransactions], async () => {
      await db.settings.clear()
      await db.transactions.clear()
      await db.periods.clear()
      await db.pots.clear()
      await db.potTransactions.clear()
    })
    // Clear persisted flags
    localStorage.removeItem('clabbi_lang')
    localStorage.removeItem('clabbi_onboarded')
    // Reload the page to get a completely fresh state
    window.location.reload()
  }

  return (
    <div className="space-y-4 pb-4">
      <h2 className="text-xl font-bold text-primary-900">{t('settings.title')}</h2>

      {/* Language */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Globe size={18} className="text-primary-500" />
          <p className="text-sm font-medium text-gray-700">{t('settings.language')}</p>
        </div>
        <div className="flex gap-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all active:scale-95 ${
                settings.language === lang.code
                  ? 'bg-primary-700 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {/* Currency */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Banknote size={18} className="text-primary-500" />
          <p className="text-sm font-medium text-gray-700">{t('settings.currency')}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {CURRENCIES.map((cur) => (
            <button
              key={cur.code}
              onClick={() => handleCurrencyChange(cur.code)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all active:scale-95 ${
                settings.currency === cur.code
                  ? 'bg-primary-700 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cur.label}
            </button>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Layers size={18} className="text-primary-500" />
          <p className="text-sm font-medium text-gray-700">{t('settings.categories')}</p>
        </div>
        <button
          onClick={() => navigate('/categories')}
          className="w-full bg-gray-50 text-gray-700 rounded-xl py-3 text-sm font-medium active:scale-95 transition-transform hover:bg-gray-100"
        >
          {t('settings.manageCategories')}
        </button>
      </div>

      {/* Period Length */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <CalendarDays size={18} className="text-primary-500" />
          <p className="text-sm font-medium text-gray-700">{t('settings.periodDays')}</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="number"
            min={1}
            max={365}
            value={periodDaysInput}
            onChange={(e) => setPeriodDaysInput(parseInt(e.target.value) || 1)}
            className="text-2xl font-bold font-mono text-primary-900 w-20 text-center outline-none bg-gray-50 rounded-xl py-2"
          />
          <span className="text-sm text-gray-400">{t('settings.days')}</span>
          <button
            onClick={handlePeriodDaysSave}
            disabled={periodDaysInput === settings.periodDays}
            className="ml-auto px-4 py-2 bg-primary-700 text-white rounded-lg text-sm font-medium active:scale-95 transition-transform disabled:opacity-30"
          >
            {t('common.save')}
          </button>
        </div>
      </div>

      {/* Tutorial */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <HelpCircle size={18} className="text-primary-500" />
          <p className="text-sm font-medium text-gray-700">{t('settings.tutorial')}</p>
        </div>
        <button
          onClick={() => window.dispatchEvent(new Event('clabbi-show-onboarding'))}
          className="w-full bg-gray-50 text-gray-700 rounded-xl py-3 text-sm font-medium active:scale-95 transition-transform hover:bg-gray-100"
        >
          {t('settings.viewTutorial')}
        </button>
      </div>

      {/* Backup / Restore */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <p className="text-sm font-medium text-gray-700 mb-3">{t('settings.backup')}</p>
        <div className="flex gap-3">
          <button onClick={handleExport} className="flex-1 flex items-center justify-center gap-2 bg-gray-50 text-gray-700 rounded-xl py-3 text-sm font-medium active:scale-95 transition-transform">
            <Download size={16} /> {t('settings.exportData')}
          </button>
          <button onClick={() => fileInputRef.current?.click()} className="flex-1 flex items-center justify-center gap-2 bg-gray-50 text-gray-700 rounded-xl py-3 text-sm font-medium active:scale-95 transition-transform">
            <Upload size={16} /> {t('settings.importData')}
          </button>
          <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
        </div>
      </div>

      {/* Reset */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-red-200">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle size={18} className="text-red-500" />
          <p className="text-sm font-medium text-red-600">{t('settings.reset.title')}</p>
        </div>
        <p className="text-xs text-gray-400 mb-4">{t('settings.reset.description')}</p>
        <button
          onClick={() => setShowResetDialog(true)}
          className="w-full bg-red-500 text-white rounded-xl py-2.5 font-medium text-sm active:scale-95 transition-transform"
        >
          {t('settings.reset.button')}
        </button>
      </div>

      {/* Reset Confirmation */}
      <ConfirmDialog
        open={showResetDialog}
        title={t('settings.reset.title')}
        message={t('settings.reset.confirm')}
        confirmLabel={t('settings.reset.button')}
        cancelLabel={t('common.cancel')}
        danger
        onConfirm={handleReset}
        onCancel={() => setShowResetDialog(false)}
      />
    </div>
  )
}
