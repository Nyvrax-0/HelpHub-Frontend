// Красивые даты и числа по-русски
export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export const formatDate = (iso) => new Date(iso).toLocaleDateString('ru-RU')

// "3.5" -> "3,5"
export const formatHours = (value) => Number(value).toLocaleString('ru-RU', { maximumFractionDigits: 1 })

// значение для <input type="datetime-local"> -> ISO-строка с часовым поясом для API
export const localInputToIso = (value) => new Date(value).toISOString()

export const isPast = (iso) => new Date(iso) <= new Date()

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
