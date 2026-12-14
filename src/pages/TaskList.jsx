import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api, { errorText } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { Empty, ErrorAlert, Loading, PageHead } from '../components/Feedback'
import TasksMap from '../components/map/TasksMap'
import Pagination from '../components/Pagination'
import { TaskGrid } from '../components/TaskCard'
import { useI18n } from '../i18n/context'

export default function TaskList() {
  const { isNgo } = useAuth()
  const { t } = useI18n()
  // фильтры и вид храним в адресе (?city=...&date=...&page=2&view=map) — ссылкой можно поделиться
  const [params, setParams] = useSearchParams()
  const city = params.get('city') || ''
  const date = params.get('date') || ''
  const page = Number(params.get('page') || 1)
  const view = params.get('view') === 'map' ? 'map' : 'list'

  const [form, setForm] = useState({ city, date })
  const [data, setData] = useState(null)
  const [mapTasks, setMapTasks] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (view !== 'list') return undefined
    let active = true
    api.get('/tasks/', { params: { city: city || undefined, date: date || undefined, page } })
      .then(({ data }) => active && (setData(data), setError('')))
      .catch((err) => active && setError(errorText(err)))
    return () => { active = false }
  }, [city, date, page, view])

  useEffect(() => {
    if (view !== 'map' || mapTasks) return
    api.get('/tasks/map/').then(({ data }) => setMapTasks(data)).catch((err) => setError(errorText(err)))
  }, [view, mapTasks])

  const update = (changes) => {
    const next = { ...Object.fromEntries(params), ...changes }
    Object.keys(next).forEach((k) => !next[k] && delete next[k])
    setParams(next)
  }

  const apply = (e) => {
    e.preventDefault()
    setData(null)
    update({ city: form.city.trim(), date: form.date, page: '' })
  }

  const reset = () => {
    setForm({ city: '', date: '' })
    setData(null)
    update({ city: '', date: '', page: '' })
  }

  const goPage = (p) => {
    update({ page: String(p) })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // на карте показываем те же фильтры, что и в списке (город — по вхождению, дата — по дню)
  const shownOnMap = (mapTasks || []).filter((task) =>
    (!city || task.city.toLowerCase().includes(city.toLowerCase())) &&
    (!date || task.starts_at.slice(0, 10) === date))

  return (
    <>
      <PageHead title={t('Задачи')} subtitle={data && view === 'list' ? t('Открытых задач: {n}', { n: data.count }) : t('Найдите, где помочь')}>
        <div className="view-switch">
          <button className={view === 'list' ? 'active' : ''} onClick={() => update({ view: '' })}><i className="bi bi-grid-3x2-gap" />{t('Список')}</button>
          <button className={view === 'map' ? 'active' : ''} onClick={() => update({ view: 'map' })}><i className="bi bi-map" />{t('Карта')}</button>
        </div>
        {isNgo && <Link className="btn btn-primary" to="/tasks/new"><i className="bi bi-plus-lg" />{t('Создать задачу')}</Link>}
      </PageHead>

      <form onSubmit={apply} className="hh-card filters row g-2 mx-0 mb-4">
        <div className="col-md-5">
          <div className="input-icon">
            <i className="bi bi-geo-alt" />
            <input className="form-control" placeholder={t('Город, например Бишкек')} aria-label={t('Город')}
              value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
        </div>
        <div className="col-md-4">
          <div className="input-icon">
            <i className="bi bi-calendar3" />
            <input className="form-control" type="date" aria-label={t('Дата')}
              value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
        </div>
        <div className="col-md-3 d-flex gap-2">
          <button className="btn btn-primary flex-grow-1"><i className="bi bi-search" />{t('Найти')}</button>
          {(city || date) && (
            <button type="button" className="btn btn-soft" onClick={reset} title={t('Сбросить')}><i className="bi bi-x-lg m-0" /></button>
          )}
        </div>
      </form>

      <ErrorAlert>{error}</ErrorAlert>

      {view === 'map' ? (
        <>
          {!mapTasks && !error && <Loading />}
          {mapTasks && (
            <>
              <TasksMap tasks={shownOnMap} />
              <p className="text-muted small mt-2">
                <i className="bi bi-info-circle me-1" />
                {t('На карте: {n}. Задачи без отмеченной точки видны только в списке.', { n: shownOnMap.length })}
              </p>
            </>
          )}
        </>
      ) : (
        <>
          {!data && !error && <Loading cards={6} />}
          {data && data.results.length === 0 && <Empty icon="search">{t('Нет открытых задач по этим условиям.')}</Empty>}
          {data && <TaskGrid tasks={data.results} />}
          <Pagination page={page} data={data} onChange={goPage} />
        </>
      )}
    </>
  )
}
