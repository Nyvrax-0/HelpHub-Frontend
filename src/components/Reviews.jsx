import { useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorText } from '../api/client'
import { useI18n } from '../i18n/context'
import { formatDate } from '../utils/format'
import Avatar from './Avatar'
import Stars from './Stars'

// Форма отзыва по отклику: НКО о волонтёре или волонтёр об НКО. existing — уже оставленный отзыв.
export function ReviewForm({ responseId, existing, label, onSaved }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(!existing)
  const [rating, setRating] = useState(existing?.rating || 0)
  const [text, setText] = useState(existing?.text || '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!open) {
    return (
      <div className="review-done">
        <Stars value={existing.rating} size="sm" />
        {existing.text && <span className="text-muted small">«{existing.text}»</span>}
        <button type="button" className="btn btn-link btn-sm p-0" onClick={() => setOpen(true)}>{t('Изменить')}</button>
      </div>
    )
  }

  const save = async (e) => {
    e.preventDefault()
    if (!rating) return setError(t('Поставьте оценку от 1 до 5.'))
    setBusy(true)
    setError('')
    try {
      await api.post(`/responses/${responseId}/review/`, { rating, text })
      setOpen(false)
      onSaved?.()
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="review-form" onSubmit={save}>
      <div className="small fw-semibold mb-1">{label}</div>
      <Stars value={rating} onChange={setRating} />
      <textarea className="form-control form-control-sm mt-2" rows={2} maxLength={1000}
        placeholder={t('Пара слов (необязательно)')} value={text} onChange={(e) => setText(e.target.value)} />
      {error && <div className="text-danger small mt-1">{error}</div>}
      <button className="btn btn-primary btn-sm mt-2" disabled={busy}>{t('Сохранить отзыв')}</button>
    </form>
  )
}

export function ReviewList({ reviews }) {
  const { t, pick } = useI18n()
  if (!reviews.length) return <p className="text-muted mb-0">{t('Пока нет отзывов')}</p>
  return (
    <div className="review-list">
      {reviews.map((r) => (
        <div key={r.id} className="review-item">
          <Link to={`/users/${r.author.id}`}><Avatar user={{ ...r.author, role: r.author_role }} /></Link>
          <div>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <Link to={`/users/${r.author.id}`} className="fw-bold text-body">{r.author.username}</Link>
              <Stars value={r.rating} size="sm" />
              <span className="text-muted small">{formatDate(r.created_at)}</span>
            </div>
            {r.text && <p className="mb-1">{r.text}</p>}
            <Link to={`/tasks/${r.task.id}`} className="small text-muted"><i className="bi bi-link-45deg" />{pick(r.task, 'title')}</Link>
          </div>
        </div>
      ))}
    </div>
  )
}
