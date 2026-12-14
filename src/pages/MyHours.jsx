import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorText } from '../api/client'
import BadgeGrid from '../components/BadgeGrid'
import { Empty, ErrorAlert, Loading, PageHead } from '../components/Feedback'
import { useI18n } from '../i18n/context'
import { formatDate, formatHours } from '../utils/format'

export default function MyHours() {
  const { t, pick } = useI18n()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/hours/').then(({ data }) => setData(data)).catch((err) => setError(errorText(err)))
  }, [])

  if (error) return <ErrorAlert>{error}</ErrorAlert>
  if (!data) return <Loading />

  const attended = data.results.filter((h) => h.attended).length
  const earned = data.badges.filter((b) => b.earned).length

  return (
    <>
      <PageHead title={t('Мои часы')} subtitle={t('Время, которое вы подарили другим')}>
        {Number(data.total) > 0 && (
          <Link className="btn btn-accent" to="/my/certificate"><i className="bi bi-file-earmark-pdf" />{t('Сертификат PDF')}</Link>
        )}
      </PageHead>
      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <div className="hh-card hh-card-body stat-card h-100">
            <div className="opacity-75 mb-2"><i className="bi bi-clock-history me-1" />{t('Всего отработано')}</div>
            <div className="big">{formatHours(data.total)} {t('ч')}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="hh-card hh-card-body h-100 stat-tile">
            <i className="bi bi-patch-check" />
            <b>{attended}</b>
            <span>{t('задач выполнено')}</span>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="hh-card hh-card-body h-100 stat-tile">
            <i className="bi bi-award" />
            <b>{earned} / {data.badges.length}</b>
            <span>{t('бейджей')}</span>
          </div>
        </div>
      </div>

      <div className="hh-card hh-card-body mb-4">
        <h2 className="section-title"><i className="bi bi-award" />{t('Бейджи')}</h2>
        <BadgeGrid badges={data.badges} />
      </div>

      {data.results.length === 0 ? (
        <Empty icon="hourglass-split">{t('Пока нет отмеченных часов. Их ставит НКО после задачи, на которую вас подтвердили.')}</Empty>
      ) : (
        <div className="hh-card table-card">
          <div className="table-responsive">
            <table className="table hh-table align-middle">
              <thead><tr><th>{t('Задача')}</th><th>{t('Организация')}</th><th>{t('Дата')}</th><th>{t('Пришёл')}</th><th className="text-end">{t('Часов')}</th></tr></thead>
              <tbody>
                {data.results.map((h) => (
                  <tr key={h.id}>
                    <td><Link to={`/tasks/${h.task.id}`} className="fw-bold">{pick(h.task, 'title')}</Link></td>
                    <td><Link to={`/users/${h.task.ngo.id}`} className="text-body">{h.task.ngo.username}</Link></td>
                    <td>{formatDate(h.task.starts_at)}</td>
                    <td>{h.attended ? <span className="badge bg-success">{t('да')}</span> : <span className="badge bg-secondary">{t('нет')}</span>}</td>
                    <td className="text-end fw-bold">{formatHours(h.hours)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  )
}
