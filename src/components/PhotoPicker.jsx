import { useRef, useState } from 'react'
import { MAX_PHOTOS } from '../api/photos'
import { useI18n } from '../i18n/context'

const ACCEPT = 'image/jpeg,image/png,image/webp'

// Поле «перетащите фото сюда или нажмите»: отдаёт выбранные файлы наружу
export default function PhotoPicker({ onFiles, disabled, left = MAX_PHOTOS }) {
  const { t } = useI18n()
  const input = useRef(null)
  const [drag, setDrag] = useState(false)

  const take = (list) => {
    const files = Array.from(list || []).filter((f) => f.type.startsWith('image/')).slice(0, left)
    if (files.length) onFiles(files)
  }

  if (left <= 0) {
    return <p className="text-muted small mb-0">{t('Загружено максимум — {n} фото. Удалите лишнее, чтобы добавить новое.', { n: MAX_PHOTOS })}</p>
  }

  return (
    <div
      className={`dropzone${drag ? ' drag' : ''}`}
      role="button"
      tabIndex={0}
      onClick={() => !disabled && input.current?.click()}
      onKeyDown={(e) => e.key === 'Enter' && input.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); if (!disabled) take(e.dataTransfer.files) }}
    >
      <i className="bi bi-cloud-arrow-up" />
      <div className="fw-semibold text-body">{t('Перетащите фото сюда или нажмите, чтобы выбрать')}</div>
      <div className="small">{t('JPG, PNG или WEBP · до 10 МБ · можно ещё {n}', { n: left })}</div>
      <input ref={input} type="file" accept={ACCEPT} multiple hidden
        onChange={(e) => { take(e.target.files); e.target.value = '' }} />
    </div>
  )
}
