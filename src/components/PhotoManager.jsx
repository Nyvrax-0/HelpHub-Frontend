import { useState } from 'react'
import { errorText } from '../api/client'
import { deletePhoto, MAX_PHOTOS, uploadPhoto } from '../api/photos'
import { useI18n } from '../i18n/context'
import { ErrorAlert } from './Feedback'
import PhotoPicker from './PhotoPicker'

// Для НКО-автора: загрузить и удалить фото объекта у готовой задачи
export default function PhotoManager({ task, onChange }) {
  const { t } = useI18n()
  const [uploading, setUploading] = useState([]) // локальные превью, пока файл грузится
  const [error, setError] = useState('')

  const upload = async (files) => {
    setError('')
    const previews = files.map((f) => ({ key: `${f.name}-${f.size}-${Math.random()}`, url: URL.createObjectURL(f), file: f }))
    setUploading(previews)
    const errors = []
    for (const p of previews) {
      try {
        await uploadPhoto(task.id, p.file)
      } catch (err) {
        errors.push(`${p.file.name}: ${errorText(err)}`)
      }
      setUploading((list) => list.filter((x) => x.key !== p.key))
      URL.revokeObjectURL(p.url)
    }
    if (errors.length) setError(errors.join(' '))
    onChange()
  }

  const remove = async (photo) => {
    if (!window.confirm(t('Удалить это фото?'))) return
    try {
      await deletePhoto(photo.id)
      onChange()
    } catch (err) {
      setError(errorText(err))
    }
  }

  const left = MAX_PHOTOS - task.photos.length - uploading.length

  return (
    <div className="hh-card hh-card-body">
      <h2 className="section-title"><i className="bi bi-images" />{t('Фото объекта')}</h2>
      <p className="text-muted small">{t('Покажите волонтёрам место работы: вход, территорию, что нужно делать.')}</p>
      <ErrorAlert>{error}</ErrorAlert>
      {(task.photos.length > 0 || uploading.length > 0) && (
        <div className="photo-grid mb-3">
          {task.photos.map((p) => (
            <div className="photo-tile" key={p.id}>
              <img src={p.url} alt="" />
              <button className="remove" type="button" title={t('Удалить')} onClick={() => remove(p)}><i className="bi bi-trash3" /></button>
            </div>
          ))}
          {uploading.map((p) => (
            <div className="photo-tile uploading" key={p.key}>
              <img src={p.url} alt="" />
              <div className="position-absolute top-50 start-50 translate-middle" style={{ zIndex: 1 }}>
                <div className="spinner-border spinner-border-sm text-primary" />
              </div>
            </div>
          ))}
        </div>
      )}
      <PhotoPicker onFiles={upload} disabled={uploading.length > 0} left={left} />
    </div>
  )
}

