import { useCallback, useEffect, useState } from 'react'
import { useI18n } from '../i18n/context'

// Галерея фото объекта: большое фото, миниатюры и просмотр на весь экран
export default function PhotoGallery({ photos, title }) {
  const { t } = useI18n()
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const count = photos.length
  const current = photos[Math.min(index, count - 1)]

  const step = useCallback((d) => setIndex((i) => (i + d + count) % count), [count])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, step])

  if (!count) return null

  return (
    <>
      <div className="gallery-main" onClick={() => setOpen(true)} role="button" aria-label={t('Открыть')}>
        <img src={current.url} alt={title} />
        <span className="pill pill-light"><i className="bi bi-arrows-fullscreen" />{count > 1 ? t('Фото {n} из {total}', { n: index + 1, total: count }) : t('Открыть')}</span>
      </div>
      {count > 1 && (
        <div className="thumbs">
          {photos.map((p, i) => (
            <button key={p.id} type="button" className={`thumb${i === index ? ' active' : ''}`} onClick={() => setIndex(i)}>
              <img src={p.url} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div className="lightbox" onClick={() => setOpen(false)}>
          <img src={current.url} alt={title} onClick={(e) => e.stopPropagation()} />
          <button className="lb-close" aria-label={t('Закрыть')}><i className="bi bi-x-lg" /></button>
          {count > 1 && (
            <>
              <button className="lb-prev" aria-label={t('Назад')} onClick={(e) => { e.stopPropagation(); step(-1) }}>
                <i className="bi bi-chevron-left" />
              </button>
              <button className="lb-next" aria-label={t('Дальше')} onClick={(e) => { e.stopPropagation(); step(1) }}>
                <i className="bi bi-chevron-right" />
              </button>
              <span className="lb-count">{index + 1} / {count}</span>
            </>
          )}
        </div>
      )}
    </>
  )
}
