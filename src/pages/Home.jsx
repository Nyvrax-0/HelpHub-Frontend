import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function Home() {
  const { user, isNgo } = useAuth()
  return (
    <div className="p-4 p-md-5 bg-white rounded-3 shadow-sm">
      <h1 className="display-6 fw-bold">HelpHub</h1>
      <p className="lead">Платформа, где НКО находят волонтёров, а волонтёры находят, чем помочь.</p>
      {!user && (
        <div className="d-flex flex-wrap gap-2">
          <Link className="btn btn-primary btn-lg" to="/register">Начать</Link>
          <Link className="btn btn-outline-primary btn-lg" to="/login">Войти</Link>
          <Link className="btn btn-link btn-lg" to="/tasks">Посмотреть задачи</Link>
        </div>
      )}
      {user && isNgo && (
        <div className="d-flex flex-wrap gap-2">
          <Link className="btn btn-primary" to="/tasks/new">Создать задачу</Link>
          <Link className="btn btn-outline-primary" to="/my/tasks">Мои задачи</Link>
        </div>
      )}
      {user && !isNgo && (
        <div className="d-flex flex-wrap gap-2">
          <Link className="btn btn-primary" to="/tasks">Смотреть задачи</Link>
          <Link className="btn btn-outline-primary" to="/my/responses">Мои отклики</Link>
          <Link className="btn btn-outline-primary" to="/my/hours">Мои часы</Link>
        </div>
      )}
    </div>
  )
}
