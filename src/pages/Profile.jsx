import { useState } from 'react'
import api, { errorText, fieldErrors } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import Avatar from '../components/Avatar'
import { ErrorAlert, SuccessAlert } from '../components/Feedback'

const FIELDS = [
  ['email', 'Email', 'email', 'envelope'],
  ['city', 'Город', 'text', 'geo-alt'],
  ['phone', 'Телефон', 'tel', 'telephone'],
]

export default function Profile() {
  const { user, setUser, isNgo } = useAuth()
  const [form, setForm] = useState({ email: user.email, city: user.city, phone: user.phone })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setError('')
    setSaved(false)
    try {
      const { data } = await api.patch('/auth/me/', form)
      setUser(data)
      setSaved(true)
    } catch (err) {
      const byField = fieldErrors(err)
      setErrors(byField)
      if (!Object.keys(byField).length) setError(errorText(err))
    }
  }

  return (
    <div className="mx-auto" style={{ maxWidth: 620 }}>
      <div className="hh-card hh-card-body">
        <div className="d-flex align-items-center gap-3 mb-4">
          <Avatar user={user} size="avatar-lg" />
          <div>
            <h1 className="h3 mb-1">{user.username}</h1>
            <span className="pill"><i className={`bi bi-${isNgo ? 'building' : 'person-heart'}`} />{isNgo ? 'НКО' : 'Волонтёр'}</span>
          </div>
        </div>
        <SuccessAlert>{saved && 'Сохранено.'}</SuccessAlert>
        <ErrorAlert>{error}</ErrorAlert>
        <form onSubmit={onSubmit} noValidate>
          {FIELDS.map(([name, label, type, icon]) => (
            <div className="mb-3" key={name}>
              <label className="form-label" htmlFor={name}>{label}</label>
              <div className="input-icon">
                <i className={`bi bi-${icon}`} />
                <input id={name} type={type} className={`form-control${errors[name] ? ' is-invalid' : ''}`}
                  value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
              </div>
              {errors[name] && <div className="invalid-feedback d-block">{errors[name]}</div>}
            </div>
          ))}
          <button className="btn btn-primary"><i className="bi bi-check-lg" />Сохранить</button>
        </form>
      </div>
    </div>
  )
}
