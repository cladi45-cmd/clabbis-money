import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import zh from './locales/zh.json'
import en from './locales/en.json'
import it from './locales/it.json'

const LANG_KEY = 'clabbi_lang'

// Read persisted language from localStorage (synchronous, no flash)
const savedLang = localStorage.getItem(LANG_KEY)

i18n.use(initReactI18next).init({
  resources: {
    zh: { translation: zh },
    en: { translation: en },
    it: { translation: it },
  },
  lng: savedLang || 'zh',
  fallbackLng: 'zh',
  interpolation: {
    escapeValue: false,
  },
})

/** Persist language to localStorage. SettingsPage also saves to DB via updateSettings. */
export function persistLanguage(lang: string): void {
  localStorage.setItem(LANG_KEY, lang)
}

export default i18n
