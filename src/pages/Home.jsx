import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { Loading } from '../components/Feedback'
import { TaskGrid } from '../components/TaskCard'

const STEPS = [
  { icon: 'megaphone', title: 'НКО публикует задачу', text: 'Что сделать, где и когда, сколько нужно людей. С фото места, чтобы было понятно, куда идти.' },
  { icon: 'hand-index-thumb', title: 'Волонтёр откликается', text: 'Выбирает задачу в своём городе и жмёт «Откликнуться». НКО подтверждает команду.', accent: true },
  { icon: 'envelope-check', title: 'Напоминание на почту', text: 'За сутки до начала подтверждённым волонтёрам приходит письмо с адресом и временем.' },
  { icon: 'award', title: 'Часы в копилку', text: 'После задачи НКО отмечает, кто пришёл и сколько часов отработал. Всё видно в профиле.', accent: true },
]

export default function Home() {
  const { user, isNgo } = useAuth()
  const [tasks, setTasks] = useState(null)

  useEffect(() => {
    api.get('/tasks/').then(({ data }) => setTasks(data)).catch(() => setTasks({ count: 0, results: [] }))
  }, [])

  return (
    <>
      <section className="hero mb-5">
        <i className="bi bi-heart-fill hero-art" />
        <span className="pill pill-light mb-3"><i className="bi bi-stars text-warning" />Волонтёрство рядом с домом</span>
        <h1 className="mb-3">Помогать — проще, чем кажется</h1>
        <p className="lead mb-4">
          HelpHub соединяет некоммерческие организации и волонтёров: задачи, отклики, напоминания и учёт часов в одном месте.
        </p>
        <div className="d-flex flex-wrap gap-2">
          {!user && (
            <>
              <Link className="btn btn-light btn-lg" to="/register"><i className="bi bi-person-plus" />Стать волонтёром</Link>
              <Link className="btn btn-outline-light btn-lg" to="/tasks"><i className="bi bi-search" />Найти задачу</Link>
            </>
          )}
          {user && isNgo && (
            <>
              <Link className="btn btn-light btn-lg" to="/tasks/new"><i className="bi bi-plus-lg" />Создать задачу</Link>
              <Link className="btn btn-outline-light btn-lg" to="/my/tasks">Мои задачи</Link>
            </>
          )}
          {user && !isNgo && (
            <>
              <Link className="btn btn-light btn-lg" to="/tasks"><i className="bi bi-search" />Найти задачу</Link>
              <Link className="btn btn-outline-light btn-lg" to="/my/hours">Мои часы</Link>
            </>
          )}
        </div>
        <div className="hero-stats">
          <div><b>{tasks ? tasks.count : '—'}</b><span>открытых задач</span></div>
          <div><b>24 ч</b><span>напоминание до начала</span></div>
          <div><b>0 сом</b><span>для НКО и волонтёров</span></div>
        </div>
      </section>

      <section className="mb-5">
        <div className="page-head">
          <div>
            <h1 className="h2">Ближайшие задачи</h1>
            <p>Выберите, где помочь на этой неделе</p>
          </div>
          <Link className="btn btn-soft" to="/tasks">Все задачи<i className="bi bi-arrow-right ms-1 me-0" /></Link>
        </div>
        {!tasks && <Loading cards={3} />}
        {tasks && tasks.results.length > 0 && <TaskGrid tasks={tasks.results.slice(0, 3)} />}
        {tasks && tasks.results.length === 0 && (
          <div className="hh-card empty">
            <i className="bi bi-calendar2-heart" />
            Пока нет открытых задач.{isNgo && <> <Link to="/tasks/new">Создайте первую</Link>.</>}
          </div>
        )}
      </section>

      <section>
        <h2 className="h2 mb-4">Как это работает</h2>
        <div className="row g-4">
          {STEPS.map((s) => (
            <div className="col-sm-6 col-lg-3" key={s.title}>
              <div className="hh-card hh-card-body step">
                <div className={`step-icon${s.accent ? ' accent' : ''}`}><i className={`bi bi-${s.icon}`} /></div>
                <h3 className="h5">{s.title}</h3>
                <p className="text-muted mb-0">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
