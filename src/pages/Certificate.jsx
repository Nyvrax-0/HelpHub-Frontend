import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorText } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { ErrorAlert, Loading } from '../components/Feedback'
import { useI18n } from '../i18n/context'
import { BADGE_INFO } from '../utils/badges'
import { formatDate, formatHours, formatLongDate } from '../utils/format'

// Сертификат волонтёра. «Скачать PDF» = печать страницы браузером в PDF (стили печати — в index.css, .print-*)
export default function Certificate() {
  const { user } = useAuth()
  const { t, locale, pick } = useI18n()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [issued] = useState(() => new Date())

  useEffect(() => {
    api.get('/hours/').then(({ data }) => setData(data)).catch((err) => setError(errorText(err)))
  }, [])

  useEffect(() => {
    const old = document.title
    document.title = `HelpHub — ${t('Сертификат')} — ${user.username}`
    return () => { document.title = old }
  }, [t, user.username])

  if (error) return <ErrorAlert>{error}</ErrorAlert>
  if (!data) return <Loading />

  const done = data.results.filter((h) => h.attended)
  const ngos = [...new Set(done.map((h) => h.task.ngo.username))]
  const badges = data.badges.filter((b) => b.earned)
  const number = `HH-${user.id}-${issued.getFullYear()}${String(issued.getMonth() + 1).padStart(2, '0')}${String(issued.getDate()).padStart(2, '0')}`

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 no-print">
        <Link className="btn btn-soft btn-sm" to="/my/hours"><i className="bi bi-arrow-left" />{t('Мои часы')}</Link>
        <div className="d-flex align-items-center gap-3">
          <span className="text-muted small d-none d-md-inline">{t('В окне печати выберите «Сохранить как PDF»')}</span>
          <button className="btn btn-accent" onClick={() => window.print()}><i className="bi bi-download" />{t('Скачать PDF')}</button>
        </div>
      </div>

      <div className="certificate">
        <div className="cert-inner">
          <div className="cert-top">
            <div className="brand"><img className="brand-logo" src="/logo-mark.png" alt="" /><span className="brand-name">HelpHub</span></div>
            <span className="cert-number">№ {number}</span>
          </div>
          <div className="cert-kicker">{t('Сертификат волонтёра')}</div>
          <div className="cert-intro">{t('Настоящим подтверждается, что')}</div>
          <div className="cert-name">{user.username}</div>
          <p className="cert-text">
            {t('принял(а) участие в волонтёрских задачах на платформе HelpHub и безвозмездно отработал(а)')}
          </p>
          <div className="cert-hours">{formatHours(data.total)} <span>{t('часов')}</span></div>
          <div className="cert-meta">
            <div><b>{done.length}</b><span>{t('задач выполнено')}</span></div>
            <div><b>{ngos.length}</b><span>{t('организаций')}</span></div>
            <div><b>{badges.length}</b><span>{t('бейджей')}</span></div>
          </div>
          {done.length > 0 && (
            <table className="cert-table">
              <thead><tr><th>{t('Задача')}</th><th>{t('Организация')}</th><th>{t('Дата')}</th><th>{t('Часов')}</th></tr></thead>
              <tbody>
                {done.slice(0, 12).map((h) => (
                  <tr key={h.id}><td>{pick(h.task, 'title')}</td><td>{h.task.ngo.username}</td><td>{formatDate(h.task.starts_at)}</td><td>{formatHours(h.hours)}</td></tr>
                ))}
              </tbody>
            </table>
          )}
          {badges.length > 0 && (
            <div className="cert-badges">
              {badges.map((b) => (
                <span key={b.code}><i className={`bi bi-${BADGE_INFO[b.code]?.icon || 'award'}`} />{t(BADGE_INFO[b.code]?.title || b.code)}</span>
              ))}
            </div>
          )}
          <div className="cert-bottom">
            <div>
              <span>{t('Дата выдачи')}</span>
              <b>{formatLongDate(issued.toISOString(), locale)}</b>
            </div>
            <div className="cert-seal"><i className="bi bi-patch-check-fill" /><small>HelpHub</small></div>
            <div className="text-end">
              <span>{t('Проверить профиль')}</span>
              <b>{window.location.host}/users/{user.id}</b>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
