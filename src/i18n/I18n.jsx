// Переключатель языка: русский (по умолчанию) и кыргызский.
// Ключ перевода — сам русский текст: t('Задачи'). Если перевода нет — показываем русский.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { I18nContext } from './context'
import ky from './ky'

const DICTS = { ru: {}, ky }
const STORAGE = 'helphub_lang'

// «Фото {n} из {total}» + {n: 1, total: 3} -> «Фото 1 из 3»
const fill = (text, vars) => (vars ? text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`)) : text)

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => (localStorage.getItem(STORAGE) === 'ky' ? 'ky' : 'ru'))

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((code) => {
    localStorage.setItem(STORAGE, code)
    setLangState(code)
  }, [])

  const t = useCallback((key, vars) => fill(DICTS[lang][key] || key, vars), [lang])
  const locale = lang === 'ky' ? 'ky-KG' : 'ru-RU'
  // текст задачи на выбранном языке: pick(task, 'title') -> title_ky, если выбран «Кыр» и перевод заполнен
  const pick = useCallback((obj, field) => (lang === 'ky' && obj?.[`${field}_ky`]) || obj?.[field] || '', [lang])
  const value = useMemo(() => ({ lang, setLang, t, locale, pick }), [lang, setLang, t, locale, pick])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

