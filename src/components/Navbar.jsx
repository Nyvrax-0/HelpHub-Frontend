import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import Avatar from './Avatar'

export default function Navbar() {
  const { user, isNgo, isVolunteer, logout } = useAuth()
  const navigate = useNavigate()
  const link = ({ isActive }) => `nav-link text-nowrap${isActive ? ' active' : ''}`

  const onLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="hh-nav">
      <div className="container d-flex flex-wrap align-items-center gap-2 py-2">
        <Link className="brand me-3" to="/">
          <span className="brand-mark"><i className="bi bi-heart-fill" /></span>
          HelpHub
        </Link>
        <nav className="nav main-nav flex-nowrap overflow-auto gap-1 order-3 order-md-2">
          <NavLink className={link} to="/tasks" end><i className="bi bi-grid me-1" />Задачи</NavLink>
          {isNgo && (
            <>
              <NavLink className={link} to="/my/tasks"><i className="bi bi-folder2-open me-1" />Мои задачи</NavLink>
              <NavLink className={link} to="/tasks/new"><i className="bi bi-plus-circle me-1" />Создать</NavLink>
            </>
          )}
          {isVolunteer && (
            <>
              <NavLink className={link} to="/my/responses"><i className="bi bi-hand-thumbs-up me-1" />Мои отклики</NavLink>
              <NavLink className={link} to="/my/hours"><i className="bi bi-clock-history me-1" />Мои часы</NavLink>
            </>
          )}
        </nav>
        <div className="ms-auto d-flex align-items-center gap-2 order-2 order-md-3">
          {user ? (
            <>
              <Link to="/profile" className="user-chip" title="Профиль">
                <Avatar user={user} />
                <span className="d-none d-sm-inline">
                  {user.username} <span className="role-text">· {isNgo ? 'НКО' : 'волонтёр'}</span>
                </span>
              </Link>
              <button className="btn btn-soft btn-sm" onClick={onLogout} title="Выйти">
                <i className="bi bi-box-arrow-right m-0" />
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-soft btn-sm" to="/login">Войти</Link>
              <Link className="btn btn-primary btn-sm" to="/register">Регистрация</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
