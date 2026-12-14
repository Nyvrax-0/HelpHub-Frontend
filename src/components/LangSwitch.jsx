import { LANGS, useI18n } from '../i18n/context'

export default function LangSwitch() {
  const { lang, setLang } = useI18n()
  return (
    <div className="lang-switch" role="group" aria-label="Язык / Тил">
      {LANGS.map((l) => (
        <button key={l.code} type="button" title={l.name} className={lang === l.code ? 'active' : ''} onClick={() => setLang(l.code)}>
          {l.label}
        </button>
      ))}
    </div>
  )
}
