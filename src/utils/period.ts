import { format, differenceInDays, isToday, type Locale } from 'date-fns'
import { zhCN, enUS, it as itLocale } from 'date-fns/locale'
import type { Language } from '../db/db'

const locales: Record<Language, Locale> = {
  zh: zhCN,
  en: enUS,
  it: itLocale,
}

export function formatPeriodDate(date: Date, language: Language, fmt: string = 'MM月dd日'): string {
  if (language === 'en' || language === 'it') {
    return format(date, 'MMM dd', { locale: locales[language] })
  }
  return format(date, 'MM月dd日', { locale: zhCN })
}

export function getRemainingDays(endDate: Date): number {
  const today = new Date()
  if (isToday(endDate)) return 1
  return Math.max(0, differenceInDays(endDate, today) + 1)
}

export function getPeriodLabel(
  startDate: Date,
  endDate: Date,
  language: Language
): string {
  const startStr = formatPeriodDate(startDate, language)
  const endStr = formatPeriodDate(endDate, language)
  return `${startStr} — ${endStr}`
}
