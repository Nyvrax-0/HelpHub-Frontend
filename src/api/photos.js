// Фото объекта у задачи
import api from './client'

export const MAX_PHOTOS = 6

export function uploadPhoto(taskId, file) {
  const body = new FormData()
  body.append('image', file)
  return api.post(`/tasks/${taskId}/photos/`, body)
}

export const deletePhoto = (id) => api.delete(`/photos/${id}/`)
