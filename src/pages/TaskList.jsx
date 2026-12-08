import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api, { errorText } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { Empty, ErrorAlert, Loading } from '../components/Feedback'
import Pagination from '../components/Pagination'
import TaskCard from '../components/TaskCard'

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
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Задачи</h1>
        {isNgo && <Link className="btn btn-primary" to="/tasks/new">Создать задачу</Link>}
      </div>

      <form onSubmit={apply} className="row g-2 mb-4">
        <div className="col-sm-6 col-md-4">
          <input className="form-control" placeholder="Город" aria-label="Город"
            value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        </div>
        <div className="col-sm-6 col-md-3">
          <input className="form-control" type="date" aria-label="Дата"
            value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </div>
        <div className="col-auto">
          <button className="btn btn-outline-primary">Найти</button>
          {(city || date) && <button type="button" className="btn btn-link" onClick={reset}>Сбросить</button>}
        </div>
      </form>

      <ErrorAlert>{error}</ErrorAlert>
      {!data && !error && <Loading />}
      {data && data.results.length === 0 && <Empty>Пока нет открытых задач по этим условиям.</Empty>}
      {data?.results.map((task) => <TaskCard key={task.id} task={task} />)}
      <Pagination page={page} data={data} onChange={goPage} />
    </>
  )
}
