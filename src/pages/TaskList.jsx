import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api, { errorText } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { Empty, ErrorAlert, Loading, PageHead } from '../components/Feedback'
import Pagination from '../components/Pagination'
import { TaskGrid } from '../components/TaskCard'

export default function TaskList() {
  const { isNgo } = useAuth()
  // фильтры храним в адресе (?city=...&date=...&page=2) — ссылкой можно поделиться
  const [params, setParams] = useSearchParams()
  const city = params.get('city') || ''
  const date = params.get('date') || ''
  const page = Number(params.get('page') || 1)

  const [form, setForm] = useState({ city, date })
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api.get('/tasks/', { params: { city: city || undefined, date: date || undefined, page } })
      .then(({ data }) => active && (setData(data), setError('')))
      .catch((err) => active && setError(errorText(err)))
    return () => { active = false }
  }, [city, date, page])

  const apply = (e) => {
    e.preventDefault()
    const next = {}
    if (form.city.trim()) next.city = form.city.trim()
    if (form.date) next.date = form.date
    setData(null)
    setParams(next)
  }

  const reset = () => {
    setForm({ city: '', date: '' })
    setData(null)
    setParams({})
  }

  const goPage = (p) => {
    const next = Object.fromEntries(params)
    next.page = String(p)
    setParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <PageHead title="Задачи" subtitle={data ? `Открытых задач: ${data.count}` : 'Найдите, где помочь'}>
        {isNgo && <Link className="btn btn-primary" to="/tasks/new"><i className="bi bi-plus-lg" />Создать задачу</Link>}
      </PageHead>

      <form onSubmit={apply} className="hh-card filters row g-2 mx-0 mb-4">
        <div className="col-md-5">
          <div className="input-icon">
            <i className="bi bi-geo-alt" />
            <input className="form-control" placeholder="Город, например Бишкек" aria-label="Город"
              value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
        </div>
        <div className="col-md-4">
          <div className="input-icon">
            <i className="bi bi-calendar3" />
            <input className="form-control" type="date" aria-label="Дата"
              value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
        </div>
        <div className="col-md-3 d-flex gap-2">
          <button className="btn btn-primary flex-grow-1"><i className="bi bi-search" />Найти</button>
          {(city || date) && (
            <button type="button" className="btn btn-soft" onClick={reset} title="Сбросить"><i className="bi bi-x-lg m-0" /></button>
          )}
        </div>
      </form>

      <ErrorAlert>{error}</ErrorAlert>
      {!data && !error && <Loading cards={6} />}
      {data && data.results.length === 0 && <Empty icon="search">Нет открытых задач по этим условиям.</Empty>}
      {data && <TaskGrid tasks={data.results} />}
      <Pagination page={page} data={data} onChange={goPage} />
    </>
  )
}
