import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { errorText, fieldErrors } from '../api/client'
import { MAX_PHOTOS, uploadPhoto } from '../api/photos'
import { useAuth } from '../auth/AuthContext'
import { ErrorAlert, PageHead } from '../components/Feedback'
import LocationPicker from '../components/map/LocationPicker'
import PhotoPicker from '../components/PhotoPicker'
import { useI18n } from '../i18n/context'
import { localInputToIso } from '../utils/format'

export default function TaskCreate() {
  const { user } = useAuth()
  const { t } = useI18n()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '', description: '', title_ky: '', description_ky: '', title_en: '', description_en: '', city: user?.city || '', address: '', starts_at: '', volunteers_needed: 1,
  })
  const [location, setLocation] = useState(null) // {latitude, longitude}
  const [photos, setPhotos] = useState([]) // [{file, url}] — загрузим после создания задачи
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [sending, setSending] = useState('')

  useEffect(() => () => photos.forEach((p) => URL.revokeObjectURL(p.url)), []) // eslint-disable-line react-hooks/exhaustive-deps

  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value })
  const addPhotos = (files) => setPhotos((list) => [...list, ...files.map((file) => ({ file, url: URL.createObjectURL(file) }))])
  const removePhoto = (i) => setPhotos((list) => list.filter((_, j) => j !== i))

  const onSubmit = async (e) => {
    e.preventDefault()
    setSending(t('Публикуем задачу…'))
    setErrors({})
    setError('')
    let task
    try {
      const payload = { ...form, ...(location || {}), starts_at: form.starts_at ? localInputToIso(form.starts_at) : '' }
      task = (await api.post('/tasks/', payload)).data
    } catch (err) {
      const byField = fieldErrors(err)
      setErrors(byField)
      if (!Object.keys(byField).length || byField.latitude) setError(byField.latitude || errorText(err))
      setSending('')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    // задача создана — грузим фото по одному
    const failed = []
    for (let i = 0; i < photos.length; i++) {
      setSending(t('Загружаем фото {n} из {total}…', { n: i + 1, total: photos.length }))
      try {
        await uploadPhoto(task.id, photos[i].file)
      } catch (err) {
        failed.push(`${photos[i].file.name}: ${errorText(err)}`)
      }
    }
    const flash = failed.length
      ? t('Задача опубликована, но не все фото загрузились ({list}). Добавьте их ниже.', { list: failed.join(' ') })
      : t('Задача опубликована!')
    navigate(`/tasks/${task.id}`, { state: { flash } })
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
    <div className="mx-auto" style={{ maxWidth: 860 }}>
      <PageHead title={t('Новая задача')} subtitle={t('Расскажите волонтёрам, что нужно сделать, где и когда')} />
      <ErrorAlert>{error}</ErrorAlert>
      <form onSubmit={onSubmit} noValidate className="d-grid gap-4">
        <div className="hh-card hh-card-body">
          <h2 className="section-title"><i className="bi bi-card-text" />{t('О задаче')}</h2>
          {input('title', t('Название'), { required: true, placeholder: t('Например: раздача горячей еды') })}
          <div className="mb-0">
            <label className="form-label" htmlFor="description">{t('Описание')}</label>
            <textarea id="description" rows={5} className={`form-control${errors.description ? ' is-invalid' : ''}`}
              placeholder={t('Что делать, что взять с собой, к кому подойти на месте')}
              value={form.description} onChange={set('description')} />
            {errors.description && <div className="invalid-feedback">{errors.description}</div>}
          </div>
        </div>

        <div className="hh-card hh-card-body">
          <h2 className="section-title"><i className="bi bi-translate" />{t('Переводы')} <span className="badge-auto"><i className="bi bi-magic" />{t('автоматически')}</span></h2>
          <p className="text-muted small">{t('Кыргызский и английский переводы сделаем автоматически. Хотите свой перевод — впишите его, автоперевод его не заменит.')}</p>
          {[['ky', t('Название на кыргызском'), t('Описание на кыргызском'), 'Мисалы: ысык тамак таратуу'],
            ['en', t('Название на английском'), t('Описание на английском'), 'E.g. hot meal distribution']].map(([code, titleLabel, descLabel, ph]) => (
            <div key={code} className="translation-block">
              {input(`title_${code}`, titleLabel, { placeholder: ph })}
              <label className="form-label" htmlFor={`description_${code}`}>{descLabel}</label>
              <textarea id={`description_${code}`} rows={3} className={`form-control${errors[`description_${code}`] ? ' is-invalid' : ''}`}
                value={form[`description_${code}`]} onChange={set(`description_${code}`)} />
              {errors[`description_${code}`] && <div className="invalid-feedback">{errors[`description_${code}`]}</div>}
            </div>
          ))}
        </div>

        <div className="hh-card hh-card-body">
          <h2 className="section-title"><i className="bi bi-geo-alt" />{t('Где и когда')}</h2>
          <div className="row">
            <div className="col-md-6">{input('city', t('Город'), { required: true, placeholder: 'Бишкек' })}</div>
            <div className="col-md-6">{input('address', t('Адрес'), { placeholder: t('ул. Токтогула, 100') })}</div>
            <div className="col-md-6">{input('starts_at', t('Когда начинается'), { type: 'datetime-local', required: true })}</div>
            <div className="col-md-6">{input('volunteers_needed', t('Сколько нужно волонтёров'), { type: 'number', min: 1 })}</div>
          </div>
          <label className="form-label mt-1">{t('Точка на карте')} <span className="text-muted fw-normal small">— {t('необязательно')}</span></label>
          <LocationPicker value={location} onChange={setLocation} address={form.address} city={form.city} />
        </div>

        <div className="hh-card hh-card-body">
          <h2 className="section-title"><i className="bi bi-images" />{t('Фото объекта')} <span className="text-muted fw-normal small">— {t('необязательно')}</span></h2>
          <p className="text-muted small">{t('Вход, территория, склад — чтобы волонтёры сразу понимали, куда идут и что их ждёт.')}</p>
          {photos.length > 0 && (
            <div className="photo-grid mb-3">
              {photos.map((p, i) => (
                <div className="photo-tile" key={p.url}>
                  <img src={p.url} alt="" />
                  <button className="remove" type="button" title={t('Убрать')} onClick={() => removePhoto(i)}><i className="bi bi-x-lg" /></button>
                </div>
              ))}
            </div>
          )}
          <PhotoPicker onFiles={addPhotos} left={MAX_PHOTOS - photos.length} disabled={Boolean(sending)} />
        </div>

        <div className="d-flex gap-2">
          <button className="btn btn-primary btn-lg" disabled={Boolean(sending)}>
            {sending ? <><span className="spinner-border spinner-border-sm me-2" />{sending}</> : <><i className="bi bi-send" />{t('Опубликовать')}</>}
          </button>
        </div>
      </form>
    </div>
  )
}
