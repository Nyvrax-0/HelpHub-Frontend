import { useState } from 'react'
import { useI18n } from '../i18n/context'

// Звёзды рейтинга: просмотр (value) или выбор (onChange)
export default function Stars({ value = 0, onChange, size = '' }) {
  const [hover, setHover] = useState(0)
  const shown = hover || value
  return (
    <span className={`stars ${size}${onChange ? ' editable' : ''}`} onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => {
        const icon = shown >= n ? 'star-fill' : shown >= n - 0.5 ? 'star-half' : 'star'
        return onChange ? (
          <button key={n} type="button" aria-label={`${n}`} onMouseEnter={() => setHover(n)} onClick={() => onChange(n)}>
            <i className={`bi bi-${icon}`} />
          </button>
        ) : (
          <i key={n} className={`bi bi-${icon}`} />
        )
      })}
    </span>
  )
}

// «★ 4,5 (12 отзывов)» — компактно, для списков
export function RatingLine({ rating }) {
  const { t } = useI18n()
  if (!rating?.count) return <span className="text-muted small">{t('Пока нет отзывов')}</span>
  return (
    <span className="rating-line">
      <i className="bi bi-star-fill" />
      <b>{rating.avg.toLocaleString('ru-RU')}</b>
      <span className="text-muted">({t('отзывов: {n}', { n: rating.count })})</span>
    </span>
  )
}
