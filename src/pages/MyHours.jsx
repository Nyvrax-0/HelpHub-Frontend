import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorText } from '../api/client'
import { Empty, ErrorAlert, Loading, PageHead } from '../components/Feedback'
import { formatDate, formatHours } from '../utils/format'

export default function MyHours() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/hours/').then(({ data }) => setData(data)).catch((err) => setError(errorText(err)))
  }, [])

  if (error) return <ErrorAlert>{error}</ErrorAlert>
  if (!data) return <Loading />

  const attended = data.results.filter((h) => h.attended).length

  return (
    <>
      <PageHead title="Мои часы" subtitle="Время, которое вы подарили другим" />
      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <div className="hh-card hh-card-body stat-card h-100">
            <div className="opacity-75 mb-2"><i className="bi bi-clock-history me-1" />Всего отработано</div>
            <div className="big">{formatHours(data.total)} ч</div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="hh-card hh-card-body h-100">
            <div className="text-muted mb-2"><i className="bi bi-patch-check me-1" />Задач выполнено</div>
            <div className="display-5 fw-bold">{attended}</div>
          </div>
        </div>
      </div>
      {data.results.length === 0 ? (
        <Empty icon="hourglass-split">Пока нет отмеченных часов. Их ставит НКО после задачи, на которую вас подтвердили.</Empty>
      ) : (
        <div className="hh-card table-card">
          <div className="table-responsive">
            <table className="table hh-table align-middle">
              <thead><tr><th>Задача</th><th>Организация</th><th>Дата</th><th>Пришёл</th><th className="text-end">Часов</th></tr></thead>
              <tbody>
                {data.results.map((h) => (
                  <tr key={h.id}>
                    <td><Link to={`/tasks/${h.task.id}`} className="fw-bold">{h.task.title}</Link></td>
                    <td>{h.task.ngo.username}</td>
                    <td>{formatDate(h.task.starts_at)}</td>
                    <td>{h.attended ? <span className="badge bg-success">да</span> : <span className="badge bg-secondary">нет</span>}</td>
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
