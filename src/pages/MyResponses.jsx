import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorText } from '../api/client'
import { ResponseBadge } from '../components/Badges'
import { Empty, ErrorAlert, Loading } from '../components/Feedback'
import Pagination from '../components/Pagination'
import { formatDateTime, isPast } from '../utils/format'

export default function MyResponses() {
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    api.get('/responses/', { params: { page } })
      .then(({ data }) => setData(data))
      .catch((err) => setError(errorText(err)))
  }, [page])

  useEffect(() => {
    load()
  }, [load])

  const cancel = async (id) => {
    setError('')
    try {
      await api.post(`/responses/${id}/cancel/`)
      load()
    } catch (err) {
      setError(errorText(err))
    }
  }

  return (
    <>
      <h1 className="h3 mb-3">Мои отклики</h1>
      <ErrorAlert>{error}</ErrorAlert>
      {!data && !error && <Loading />}
      {data && data.results.length === 0 && (
        <Empty>Вы ещё ни на что не откликнулись. <Link to="/tasks">Посмотреть задачи</Link></Empty>
      )}
      {data?.results.length > 0 && (
        <div className="table-responsive">
          <table className="table table-hover bg-white shadow-sm align-middle">
            <thead><tr><th>Задача</th><th>НКО</th><th>Когда</th><th>Статус</th><th /></tr></thead>
            <tbody>
              {data.results.map((r) => (
                <tr key={r.id}>
                  <td><Link to={`/tasks/${r.task.id}`}>{r.task.title}</Link><div className="small text-muted">{r.task.city}</div></td>
                  <td>{r.task.ngo.username}</td>
                  <td className="text-nowrap">{formatDateTime(r.task.starts_at)}</td>
                  <td><ResponseBadge status={r.status} /></td>
                  <td className="text-end">
                    {['pending', 'confirmed'].includes(r.status) && !isPast(r.task.starts_at) && (
                      <button className="btn btn-outline-danger btn-sm" onClick={() => cancel(r.id)}>Отменить</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} data={data} onChange={setPage} />
    </>
  )
}
