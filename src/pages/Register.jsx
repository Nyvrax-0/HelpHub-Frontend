import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { errorText, fieldErrors } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import AuthLayout from '../components/AuthLayout'
import { ErrorAlert } from '../components/Feedback'
import PasswordInput from '../components/PasswordInput'
import { useI18n } from '../i18n/context'

const FIELDS = [
  { name: 'username', label: 'Имя пользователя (для входа)', icon: 'person', autoComplete: 'username', required: true },
  { name: 'email', label: 'Email', icon: 'envelope', type: 'email', autoComplete: 'email', required: true,
    help: 'Сюда придёт напоминание о задаче.' },
  { name: 'password', label: 'Пароль', icon: 'lock', type: 'password', autoComplete: 'new-password', required: true,
    help: 'Минимум 8 символов, не только цифры и не слишком простой.' },
  { name: 'city', label: 'Город', icon: 'geo-alt', half: true },
  { name: 'phone', label: 'Телефон', icon: 'telephone', type: 'tel', half: true },
]

const ROLES = [
  { value: 'volunteer', icon: 'person-heart', title: 'Волонтёр', text: 'Хочу помогать' },
  { value: 'ngo', icon: 'building', title: 'НКО', text: 'Ищу волонтёров' },
]

export default function Register() {
  const { t } = useI18n()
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
    <AuthLayout title={t('Создать аккаунт')} subtitle={t('Это займёт минуту')}>
      <ErrorAlert>{error}</ErrorAlert>
      <form onSubmit={onSubmit} noValidate>
        <div className="role-switch mb-4">
          {ROLES.map((r) => (
            <button key={r.value} type="button" onClick={() => setForm({ ...form, role: r.value })}
              className={`role-option${form.role === r.value ? ' active' : ''}`}>
              <i className={`bi bi-${r.icon}`} />
              <b>{t(r.title)}</b>
              <small>{t(r.text)}</small>
            </button>
          ))}
        </div>
        <div className="row">
          {FIELDS.map((f) => (
            <div className={`mb-3 ${f.half ? 'col-sm-6' : 'col-12'}`} key={f.name}>
              <label className="form-label" htmlFor={f.name}>{t(f.label)}</label>
              {f.type === 'password' ? (
                <PasswordInput id={f.name} autoComplete={f.autoComplete} required={f.required}
                  className={`form-control${errors[f.name] ? ' is-invalid' : ''}`}
                  value={form[f.name]} onChange={set(f.name)} />
              ) : (
                <div className="input-icon">
                  <i className={`bi bi-${f.icon}`} />
                  <input id={f.name} type={f.type || 'text'} autoComplete={f.autoComplete} required={f.required}
                    className={`form-control${errors[f.name] ? ' is-invalid' : ''}`}
                    value={form[f.name]} onChange={set(f.name)} />
                </div>
              )}
              {errors[f.name] ? <div className="invalid-feedback d-block">{errors[f.name]}</div>
                : f.help && <div className="form-text">{t(f.help)}</div>}
            </div>
          ))}
        </div>
        <button className="btn btn-primary btn-lg w-100 mt-2" disabled={sending}>{sending ? t('Создаём…') : t('Создать аккаунт')}</button>
      </form>
      <p className="mt-4 mb-0 text-center text-muted">{t('Уже есть аккаунт?')} <Link to="/login" className="fw-semibold">{t('Войти')}</Link></p>
    </AuthLayout>
  )
}
