import { useState } from 'react'
import api, { errorText, fieldErrors } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { ErrorAlert } from '../components/Feedback'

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
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="card shadow-sm"><div className="card-body p-4">
          <h2 className="h4 mb-1">{user.username}</h2>
          <p className="text-muted">{isNgo ? 'НКО' : 'Волонтёр'}</p>
          {saved && <div className="alert alert-success">Сохранено.</div>}
          <ErrorAlert>{error}</ErrorAlert>
          <form onSubmit={onSubmit} noValidate>
            {[['email', 'Email', 'email'], ['city', 'Город', 'text'], ['phone', 'Телефон', 'tel']].map(([name, label, type]) => (
              <div className="mb-3" key={name}>
                <label className="form-label" htmlFor={name}>{label}</label>
                <input id={name} type={type} className={`form-control${errors[name] ? ' is-invalid' : ''}`}
                  value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
                {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
              </div>
            ))}
            <button className="btn btn-primary">Сохранить</button>
          </form>
        </div></div>
      </div>
    </div>
  )
}
