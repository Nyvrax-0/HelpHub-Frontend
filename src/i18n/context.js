import { createContext, useContext } from 'react'

export const I18nContext = createContext(null)

export const LANGS = [
  { code: 'ru', label: 'Рус', name: 'Русский' },
  { code: 'ky', label: 'Кыр', name: 'Кыргызча' },
  { code: 'en', label: 'Eng', name: 'English' },
]

export function useI18n() {
  return useContext(I18nContext)
}
