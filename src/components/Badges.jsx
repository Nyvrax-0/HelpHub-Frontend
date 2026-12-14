import { useI18n } from '../i18n/context'
import { RESPONSE_STATUS, TASK_STATUS } from '../utils/format'

export function ResponseBadge({ status }) {
  const { t } = useI18n()
  const s = RESPONSE_STATUS[status] || { text: status, color: 'secondary' }
  return <span className={`badge bg-${s.color}`}>{t(s.text)}</span>
}

export function TaskBadge({ status }) {
  const { t } = useI18n()
  const s = TASK_STATUS[status] || { text: status, color: 'secondary' }
  return <span className={`badge bg-${s.color}`}>{t(s.text)}</span>
}
