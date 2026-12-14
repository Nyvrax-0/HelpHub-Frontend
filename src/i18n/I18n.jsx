// Переключатель языка: русский (по умолчанию), кыргызский и английский.
// Ключ перевода — сам русский текст: t('Задачи'). Если перевода нет — показываем русский.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { I18nContext } from './context'
import en from './en'
import ky from './ky'

const DICTS = { ru: {}, ky, en }
const LOCALES = { ru: 'ru-RU', ky: 'ky-KG', en: 'en-GB' }
const STORAGE = 'helphub_lang'

// «Фото {n} из {total}» + {n: 1, total: 3} -> «Фото 1 из 3»
const fill = (text, vars) => (vars ? text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`)) : text)

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => (DICTS[localStorage.getItem(STORAGE)] ? localStorage.getItem(STORAGE) : 'ru'))

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((code) => {
    localStorage.setItem(STORAGE, code)
    setLangState(code)
  }, [])

  const t = useCallback((key, vars) => fill(DICTS[lang][key] || key, vars), [lang])
  const locale = LOCALES[lang]
  // текст задачи на выбранном языке: pick(task, 'title') -> title_ky / title_en, если перевод заполнен, иначе русский
  const pick = useCallback((obj, field) => (lang !== 'ru' && obj?.[`${field}_${lang}`]) || obj?.[field] || '', [lang])
  const value = useMemo(() => ({ lang, setLang, t, locale, pick }), [lang, setLang, t, locale, pick])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

