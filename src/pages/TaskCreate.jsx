import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { errorText, fieldErrors } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { ErrorAlert } from '../components/Feedback'
import { localInputToIso } from '../utils/format'

export default function TaskCreate() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '', description: '', city: user?.city || '', address: '', starts_at: '', volunteers_needed: 1,
  })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    setErrors({})
    setError('')
    try {
      const payload = { ...form, starts_at: form.starts_at ? localInputToIso(form.starts_at) : '' }
      const { data } = await api.post('/tasks/', payload)
      navigate(`/tasks/${data.id}`, { state: { flash: 'Задача опубликована!' } })
    } catch (err) {
      const byField = fieldErrors(err)
      setErrors(byField)
      if (!Object.keys(byField).length) setError(errorText(err))
    } finally {
      setSending(false)
    }
  }

  const input = (name, label, props = {}) => (
    <div className="mb-3">
      <label className="form-label" htmlFor={name}>{label}</label>
      <input id={name} className={`form-control${errors[name] ? ' is-invalid' : ''}`}
        value={form[name]} onChange={set(name)} {...props} />
      {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
    </div>
  )

  return (
    <div className="row justify-content-center">
      <div className="col-md-8">
        <div className="card shadow-sm"><div className="card-body p-4">
          <h2 className="h4 mb-3">Новая задача</h2>
          <ErrorAlert>{error}</ErrorAlert>
          <form onSubmit={onSubmit} noValidate>
            {input('title', 'Название', { required: true, placeholder: 'Например: раздача еды' })}
            <div className="mb-3">
              <label className="form-label" htmlFor="description">Описание</label>
              <textarea id="description" rows={5} className={`form-control${errors.description ? ' is-invalid' : ''}`}
                value={form.description} onChange={set('description')} />
              {errors.description && <div className="invalid-feedback">{errors.description}</div>}
            </div>
            <div className="row">
              <div className="col-md-6">{input('city', 'Город', { required: true })}</div>
              <div className="col-md-6">{input('address', 'Адрес (необязательно)')}</div>
              <div className="col-md-6">{input('starts_at', 'Когда начинается', { type: 'datetime-local', required: true })}</div>
              <div className="col-md-6">{input('volunteers_needed', 'Сколько нужно волонтёров', { type: 'number', min: 1 })}</div>
            </div>
            <button className="btn btn-primary" disabled={sending}>{sending ? 'Публикуем…' : 'Опубликовать'}</button>
          </form>
        </div></div>
      </div>
    </div>
  )
}
