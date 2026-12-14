import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { useI18n } from '../i18n/context'
import Avatar from './Avatar'
import LangSwitch from './LangSwitch'

export default function Navbar() {
  const { user, isNgo, isVolunteer, logout } = useAuth()
  const { t } = useI18n()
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
          <img className="brand-logo" src="/logo-mark.png" alt="" />
          <span className="brand-name">HelpHub</span>
        </Link>
        <nav className="nav main-nav flex-nowrap overflow-auto gap-1 order-3 order-md-2">
          <NavLink className={link} to="/tasks" end><i className="bi bi-grid me-1" />{t('Задачи')}</NavLink>
          {isNgo && (
            <>
              <NavLink className={link} to="/my/tasks"><i className="bi bi-folder2-open me-1" />{t('Мои задачи')}</NavLink>
              <NavLink className={link} to="/tasks/new"><i className="bi bi-plus-circle me-1" />{t('Создать')}</NavLink>
            </>
          )}
          {isVolunteer && (
            <>
              <NavLink className={link} to="/my/responses"><i className="bi bi-hand-thumbs-up me-1" />{t('Мои отклики')}</NavLink>
              <NavLink className={link} to="/my/hours"><i className="bi bi-award me-1" />{t('Мои часы')}</NavLink>
            </>
          )}
        </nav>
        <div className="ms-auto d-flex align-items-center gap-2 order-2 order-md-3">
          <LangSwitch />
          {user ? (
            <>
              <Link to="/profile" className="user-chip" title={t('Профиль')}>
                <Avatar user={user} />
                <span className="d-none d-sm-inline">
                  {user.username} <span className="role-text">· {isNgo ? t('НКО') : t('волонтёр')}</span>
                </span>
              </Link>
              <button className="btn btn-soft btn-sm" onClick={onLogout} title={t('Выйти')}>
                <i className="bi bi-box-arrow-right m-0" />
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-soft btn-sm" to="/login">{t('Войти')}</Link>
              <Link className="btn btn-primary btn-sm" to="/register">{t('Регистрация')}</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
