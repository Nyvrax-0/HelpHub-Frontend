import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorText } from '../api/client'
import { ResponseBadge } from '../components/Badges'
import { Empty, ErrorAlert, Loading, PageHead } from '../components/Feedback'
import Pagination from '../components/Pagination'
import { formatDateTime, isPast } from '../utils/format'
import { useI18n } from '../i18n/context'

export default function MyResponses() {
  const { t, pick } = useI18n()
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
    if (!window.confirm(t('Отменить отклик?'))) return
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
      <PageHead title={t('Мои отклики')} subtitle={t('Задачи, на которые вы откликнулись')}>
        <Link className="btn btn-soft" to="/tasks"><i className="bi bi-search" />{t('Найти ещё')}</Link>
      </PageHead>
      <ErrorAlert>{error}</ErrorAlert>
      {!data && !error && <Loading />}
      {data && data.results.length === 0 && (
        <Empty icon="hand-thumbs-up">{t('Вы ещё ни на что не откликнулись.')} <Link to="/tasks">{t('Посмотреть задачи')}</Link></Empty>
      )}
      {data?.results.length > 0 && (
        <div className="hh-card table-card">
          <div className="table-responsive">
            <table className="table hh-table align-middle">
              <thead><tr><th>{t('Задача')}</th><th>{t('Организация')}</th><th>{t('Когда')}</th><th>{t('Статус')}</th><th /></tr></thead>
              <tbody>
                {data.results.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <Link to={`/tasks/${r.task.id}`} className="fw-bold">{pick(r.task, 'title')}</Link>
                      <div className="small text-muted"><i className="bi bi-geo-alt me-1" />{r.task.city}</div>
                    </td>
                    <td><Link to={`/users/${r.task.ngo.id}`} className="text-body">{r.task.ngo.username}</Link></td>
                    <td className="text-nowrap">{formatDateTime(r.task.starts_at)}</td>
                    <td><ResponseBadge status={r.status} /></td>
                    <td className="text-end">
                      {['pending', 'confirmed'].includes(r.status) && !isPast(r.task.starts_at) && (
                        <button className="btn btn-outline-danger btn-sm" onClick={() => cancel(r.id)}>{t('Отменить')}</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Pagination page={page} data={data} onChange={setPage} />
    </>
  )
}
