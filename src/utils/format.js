// Даты и числа. Числовой формат одинаковый для русского и кыргызского (дд.мм.гггг).
export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export const formatDate = (iso) => new Date(iso).toLocaleDateString('ru-RU')

// браузеры обычно не знают кыргызские названия месяцев — держим свои
const KY_MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']

// «15 декабря 2026 г.» / «2026-жыл, 15-декабрь» — для профиля и сертификата
export const formatLongDate = (iso, locale = 'ru-RU') => {
  const d = new Date(iso)
  if (locale.startsWith('ky')) return `${d.getFullYear()}-жыл, ${d.getDate()}-${KY_MONTHS[d.getMonth()]}`
  return d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })
}

// "3.5" -> "3,5"
export const formatHours = (value) => Number(value).toLocaleString('ru-RU', { maximumFractionDigits: 1 })

// значение для <input type="datetime-local"> -> ISO-строка с часовым поясом для API
export const localInputToIso = (value) => new Date(value).toISOString()

export const isPast = (iso) => new Date(iso) <= new Date()

// тексты статусов переводятся через t() там, где показываются
export const RESPONSE_STATUS = {
  pending: { text: 'Ждёт ответа', color: 'warning text-dark' },
  confirmed: { text: 'Подтверждён', color: 'success' },
  rejected: { text: 'Отклонён', color: 'danger' },
  cancelled: { text: 'Отменён', color: 'secondary' },
}

export const TASK_STATUS = {
  open: { text: 'Открыта', color: 'success' },
  closed: { text: 'Закрыта', color: 'secondary' },
}

// центр карты по умолчанию — Бишкек
export const DEFAULT_CENTER = [42.8746, 74.5698]
