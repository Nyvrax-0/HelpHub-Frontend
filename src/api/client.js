// Один axios-клиент на всё приложение.
// Сам подставляет JWT-токен в запросы и обновляет его, когда access истёк.
import axios from 'axios'

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const ACCESS = 'helphub_access'
const REFRESH = 'helphub_refresh'

export const tokens = {
  get access() {
    return localStorage.getItem(ACCESS)
  },
  get refresh() {
    return localStorage.getItem(REFRESH)
  },
  save({ access, refresh }) {
    if (access) localStorage.setItem(ACCESS, access)
    if (refresh) localStorage.setItem(REFRESH, refresh)
  },
  clear() {
    localStorage.removeItem(ACCESS)
    localStorage.removeItem(REFRESH)
  },
}

const api = axios.create({ baseURL: API_URL })

// перед каждым запросом добавляем заголовок Authorization: Bearer <access>
api.interceptors.request.use((config) => {
  if (tokens.access) config.headers.Authorization = `Bearer ${tokens.access}`
  return config
})

// если сервер ответил 401 (access истёк) — один раз пробуем обновить токен и повторить запрос
let refreshing = null // общий промис, чтобы при нескольких запросах обновлять токен один раз

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const isAuthUrl = original?.url?.startsWith('/auth/login') || original?.url?.startsWith('/auth/refresh')
    if (error.response?.status !== 401 || original._retry || isAuthUrl || !tokens.refresh) {
      return Promise.reject(error)
    }
    original._retry = true
    try {
      refreshing ??= axios.post(`${API_URL}/auth/refresh/`, { refresh: tokens.refresh })
      const { data } = await refreshing
      tokens.save(data)
      return api(original)
    } catch (refreshError) {
      tokens.clear() // refresh тоже истёк — пользователю нужно войти заново
      window.dispatchEvent(new Event('helphub:logout'))
      return Promise.reject(refreshError)
    } finally {
      refreshing = null
    }
  },
)

// Превращает ошибку от API в понятный текст для пользователя
export function errorText(error) {
  if (!error.response) return 'Сервер недоступен. Проверь, что бэкенд запущен.'
  const data = error.response.data
  if (typeof data === 'string') return `Ошибка ${error.response.status}`
  if (data?.detail) return data.detail
  // ошибки полей: {"title": ["Обязательное поле."], ...}
  return Object.values(data || {})
    .flat()
    .join(' ')
}

// Ошибки по полям формы: {"username": "Такой пользователь уже есть"}
export function fieldErrors(error) {
  const data = error.response?.data
  if (!data || typeof data !== 'object' || data.detail) return {}
  return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, [v].flat().join(' ')]))
}

export default api
