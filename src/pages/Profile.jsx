import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorText, fieldErrors } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import Avatar from '../components/Avatar'
import { ErrorAlert, SuccessAlert } from '../components/Feedback'
import { useI18n } from '../i18n/context'

export default function Profile() {
  const { user, setUser, isNgo } = useAuth()
  const { t } = useI18n()
  const fileInput = useRef(null)
  const [form, setForm] = useState({
    email: user.email, city: user.city, phone: user.phone, about: user.about || '', website: user.website || '',
  })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [saved, setSaved] = useState('')
  const [uploading, setUploading] = useState(false)

  const FIELDS = [
    ['email', t('Email'), 'email', 'envelope'],
    ['city', t('Город'), 'text', 'geo-alt'],
    ['phone', t('Телефон'), 'tel', 'telephone'],
    ['website', isNgo ? t('Сайт или соцсеть организации') : t('Ссылка на соцсеть'), 'url', 'globe2'],
  ]

  const onSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setError('')
    setSaved('')
    try {
      const { data } = await api.patch('/auth/me/', form)
      setUser(data)
      setSaved(t('Сохранено.'))
    } catch (err) {
      const byField = fieldErrors(err)
      setErrors(byField)
      if (!Object.keys(byField).length) setError(errorText(err))
    }
  }

  const uploadAvatar = async (file) => {
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const body = new FormData()
      body.append('image', file)
      const { data } = await api.post('/auth/me/avatar/', body)
      setUser(data)
      setSaved(isNgo ? t('Логотип обновлён.') : t('Фото обновлено.'))
    } catch (err) {
      setError(errorText(err))
    } finally {
      setUploading(false)
    }
  }

  const removeAvatar = async () => {
    const { data } = await api.delete('/auth/me/avatar/')
    setUser(data)
  }

  return (
    <div className="mx-auto" style={{ maxWidth: 680 }}>
      <div className="hh-card hh-card-body">
        <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
          <div className="position-relative">
            <Avatar user={user} size="avatar-xl" />
            {uploading && <div className="avatar-loading"><span className="spinner-border spinner-border-sm" /></div>}
          </div>
          <div className="flex-grow-1">
            <h1 className="h3 mb-1">{user.username}</h1>
            <span className="pill"><i className={`bi bi-${isNgo ? 'building' : 'person-heart'}`} />{isNgo ? t('НКО') : t('Волонтёр')}</span>
            <div className="d-flex flex-wrap gap-2 mt-2">
              <button type="button" className="btn btn-soft btn-sm" onClick={() => fileInput.current?.click()} disabled={uploading}>
                <i className="bi bi-camera" />{isNgo ? t('Загрузить логотип') : t('Загрузить фото')}
              </button>
              {user.avatar_url && (
                <button type="button" className="btn btn-link btn-sm text-danger" onClick={removeAvatar}>{t('Удалить')}</button>
              )}
              <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" hidden
                onChange={(e) => { uploadAvatar(e.target.files[0]); e.target.value = '' }} />
            </div>
          </div>
          <Link to={`/users/${user.id}`} className="btn btn-soft btn-sm align-self-start">
            <i className="bi bi-eye" />{t('Публичный профиль')}
          </Link>
        </div>
        <SuccessAlert>{saved}</SuccessAlert>
        <ErrorAlert>{error}</ErrorAlert>
        <form onSubmit={onSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label" htmlFor="about">{isNgo ? t('Об организации') : t('О себе')}</label>
            <textarea id="about" rows={4} maxLength={2000} className={`form-control${errors.about ? ' is-invalid' : ''}`}
              placeholder={isNgo ? t('Чем занимается организация, кому помогает, как давно работает') : t('Чем любите помогать, какой опыт есть')}
              value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} />
            {errors.about && <div className="invalid-feedback">{errors.about}</div>}
            <div className="form-text">{t('Это видно всем в вашем публичном профиле.')}</div>
          </div>
          <div className="row">
            {FIELDS.map(([name, label, type, icon]) => (
              <div className="col-md-6 mb-3" key={name}>
                <label className="form-label" htmlFor={name}>{label}</label>
                <div className="input-icon">
                  <i className={`bi bi-${icon}`} />
                  <input id={name} type={type} className={`form-control${errors[name] ? ' is-invalid' : ''}`}
                    placeholder={name === 'website' ? 'https://' : ''}
                    value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
                </div>
                {errors[name] && <div className="invalid-feedback d-block">{errors[name]}</div>}
              </div>
            ))}
          </div>
          <p className="text-muted small"><i className="bi bi-lock me-1" />{isNgo ? t('Email и телефон не показываются в публичном профиле.') : t('Email и телефон видны только НКО, на чьи задачи вы откликнулись.')}</p>
          <button className="btn btn-primary"><i className="bi bi-check-lg" />{t('Сохранить')}</button>
        </form>
      </div>
    </div>
  )
}
