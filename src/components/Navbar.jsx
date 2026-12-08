import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function Navbar() {
  const { user, isNgo, isVolunteer, logout } = useAuth()
  const navigate = useNavigate()
  const link = ({ isActive }) => `nav-link text-nowrap${isActive ? ' active fw-semibold' : ''}`

  const onLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar navbar-expand navbar-dark bg-primary">
      <div className="container flex-wrap">
        <Link className="navbar-brand fw-bold" to="/">
          HelpHub
        </Link>
        <div className="navbar-nav flex-wrap">
          <NavLink className={link} to="/tasks" end>
            Задачи
          </NavLink>
          {isNgo && (
            <NavLink className={link} to="/my/tasks">
              Мои задачи
            </NavLink>
          )}
          {isVolunteer && (
            <>
              <NavLink className={link} to="/my/responses">
                Мои отклики
              </NavLink>
              <NavLink className={link} to="/my/hours">
                Мои часы
              </NavLink>
            </>
          )}
        </div>
        <div className="ms-auto d-flex align-items-center gap-2">
          {user ? (
            <>
              <Link to="/profile" className="text-white text-decoration-none me-2 d-none d-md-inline">
                {user.username} · {isNgo ? 'НКО' : 'Волонтёр'}
              </Link>
              <button className="btn btn-outline-light btn-sm" onClick={onLogout}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-outline-light btn-sm" to="/login">
                Войти
              </Link>
              <Link className="btn btn-light btn-sm" to="/register">
                Регистрация
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
