import { RESPONSE_STATUS, TASK_STATUS } from '../utils/format'

export function ResponseBadge({ status }) {
  const s = RESPONSE_STATUS[status] || { text: status, color: 'secondary' }
  return <span className={`badge bg-${s.color}`}>{s.text}</span>
}

export function TaskBadge({ status }) {
  const s = TASK_STATUS[status] || { text: status, color: 'secondary' }
  return <span className={`badge bg-${s.color}`}>{s.text}</span>
}
