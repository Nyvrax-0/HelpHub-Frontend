import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { errorText } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { ErrorAlert } from '../components/Feedback'

export default function Login() {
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
      setError(err.response?.status === 401 ? 'Неверное имя пользователя или пароль.' : errorText(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-md-5">
        <div className="card shadow-sm"><div className="card-body p-4">
          <h2 className="h4 mb-3">Вход</h2>
          <ErrorAlert>{error}</ErrorAlert>
          <form onSubmit={onSubmit}>
            <div className="mb-3">
              <label className="form-label" htmlFor="username">Имя пользователя</label>
              <input id="username" className="form-control" autoComplete="username" required
                value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="password">Пароль</label>
              <input id="password" type="password" className="form-control" autoComplete="current-password" required
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <button className="btn btn-primary" disabled={sending}>{sending ? 'Входим…' : 'Войти'}</button>
          </form>
          <p className="mt-3 mb-0">Нет аккаунта? <Link to="/register">Зарегистрироваться</Link></p>
        </div></div>
      </div>
    </div>
  )
}
