import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { errorText } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import AuthLayout from '../components/AuthLayout'
import { ErrorAlert } from '../components/Feedback'
import { useI18n } from '../i18n/context'

export default function Login() {
  const { t } = useI18n()
  const { user, login } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  // уже вошёл (или только что вошёл) — возвращаем туда, куда человек шёл до логина
  if (user) return <Navigate to={location.state?.from || '/'} replace />

  const onSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      await login(form.username, form.password) // после входа сработает Navigate выше
    } catch (err) {
      setError(err.response?.status === 401 ? t('Неверное имя пользователя или пароль.') : errorText(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <AuthLayout title={t('С возвращением!')} subtitle={t('Войдите, чтобы откликаться на задачи или управлять своими')}>
      <ErrorAlert>{error}</ErrorAlert>
      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="username">{t('Имя пользователя')}</label>
          <div className="input-icon">
            <i className="bi bi-person" />
            <input id="username" className="form-control" autoComplete="username" required
              value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          </div>
        </div>
        <div className="mb-4">
          <label className="form-label" htmlFor="password">{t('Пароль')}</label>
          <div className="input-icon">
            <i className="bi bi-lock" />
            <input id="password" type="password" className="form-control" autoComplete="current-password" required
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
        </div>
        <button className="btn btn-primary btn-lg w-100" disabled={sending}>{sending ? t('Входим…') : t('Войти')}</button>
      </form>
      <p className="mt-4 mb-0 text-center text-muted">{t('Нет аккаунта?')} <Link to="/register" className="fw-semibold">{t('Зарегистрироваться')}</Link></p>
    </AuthLayout>
  )
}
