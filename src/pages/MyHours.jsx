import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorText } from '../api/client'
import { Empty, ErrorAlert, Loading } from '../components/Feedback'
import { formatDate, formatHours } from '../utils/format'

export default function MyHours() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/hours/').then(({ data }) => setData(data)).catch((err) => setError(errorText(err)))
  }, [])

  if (error) return <ErrorAlert>{error}</ErrorAlert>
  if (!data) return <Loading />

  return (
    <>
      <h1 className="h3 mb-3">Мои часы</h1>
      <div className="card shadow-sm mb-4"><div className="card-body">
        <div className="text-muted">Всего отработано</div>
        <div className="display-5 fw-bold">{formatHours(data.total)} ч</div>
      </div></div>
      {data.results.length === 0 ? (
        <Empty>Пока нет отмеченных часов. Их ставит НКО после задачи, на которую вас подтвердили.</Empty>
      ) : (
        <div className="table-responsive">
          <table className="table bg-white shadow-sm align-middle">
            <thead><tr><th>Задача</th><th>НКО</th><th>Дата</th><th>Пришёл</th><th className="text-end">Часов</th></tr></thead>
            <tbody>
              {data.results.map((h) => (
                <tr key={h.id}>
                  <td><Link to={`/tasks/${h.task.id}`}>{h.task.title}</Link></td>
                  <td>{h.task.ngo.username}</td>
                  <td>{formatDate(h.task.starts_at)}</td>
                  <td>{h.attended ? <span className="badge bg-success">да</span> : <span className="badge bg-secondary">нет</span>}</td>
                  <td className="text-end">{formatHours(h.hours)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
