import { createContext, useContext, useMemo, useState } from 'react'
import { translations } from '../i18n/translations'

const LanguageContext = createContext(null)
const supported = ['en', 'hi', 'mr']

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(localStorage.getItem('lang') || 'en')

  const value = useMemo(
    () => ({
      language,
      setLanguage: (lang) => {
        if (!supported.includes(lang)) return
        localStorage.setItem('lang', lang)
        setLanguage(lang)
      },
      t: (key) => translations?.[language]?.[key] || translations.en[key] || key,
    }),
    [language],
  )

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider')
  return ctx
}
