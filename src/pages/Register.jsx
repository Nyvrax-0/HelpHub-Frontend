import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { errorText, fieldErrors } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { ErrorAlert } from '../components/Feedback'

const FIELDS = [
  { name: 'username', label: 'Имя пользователя (для входа)', autoComplete: 'username', required: true },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', required: true },
  { name: 'password', label: 'Пароль', type: 'password', autoComplete: 'new-password', required: true,
    help: 'Минимум 8 символов, не только цифры и не слишком простой.' },
  { name: 'city', label: 'Город' },
  { name: 'phone', label: 'Телефон', type: 'tel' },
]

export default function Register() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '', role: 'volunteer', city: '', phone: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  if (user) return <Navigate to="/" replace />

  const onSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    setErrors({})
    setError('')
    try {
      await register(form)
      navigate('/', { replace: true })
    } catch (err) {
      const byField = fieldErrors(err)
      setErrors(byField)
      if (!Object.keys(byField).length || byField.non_field_errors) setError(errorText(err))
    } finally {
      setSending(false)
    }
  }

  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value })

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="card shadow-sm"><div className="card-body p-4">
          <h2 className="h4 mb-3">Регистрация</h2>
          <ErrorAlert>{error}</ErrorAlert>
          <form onSubmit={onSubmit} noValidate>
            <div className="mb-3">
              <span className="form-label d-block">Кто вы?</span>
              <div className="btn-group w-100" role="group">
                {[['volunteer', 'Волонтёр'], ['ngo', 'НКО']].map(([value, text]) => (
                  <button key={value} type="button" onClick={() => setForm({ ...form, role: value })}
                    className={`btn ${form.role === value ? 'btn-primary' : 'btn-outline-primary'}`}>
                    {text}
                  </button>
                ))}
              </div>
            </div>
            {FIELDS.map((f) => (
              <div className="mb-3" key={f.name}>
                <label className="form-label" htmlFor={f.name}>{f.label}</label>
                <input id={f.name} type={f.type || 'text'} autoComplete={f.autoComplete} required={f.required}
                  className={`form-control${errors[f.name] ? ' is-invalid' : ''}`}
                  value={form[f.name]} onChange={set(f.name)} />
                {errors[f.name] ? <div className="invalid-feedback">{errors[f.name]}</div>
                  : f.help && <div className="form-text">{f.help}</div>}
              </div>
            ))}
            <button className="btn btn-primary" disabled={sending}>{sending ? 'Создаём…' : 'Создать аккаунт'}</button>
          </form>
          <p className="mt-3 mb-0">Уже есть аккаунт? <Link to="/login">Войти</Link></p>
        </div></div>
      </div>
    </div>
  )
}
