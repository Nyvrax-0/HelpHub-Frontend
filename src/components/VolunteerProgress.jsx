import { useI18n } from '../i18n/context'

// Полоска «набрано волонтёров»: 2 из 5
export default function VolunteerProgress({ confirmed, needed }) {
  const { t } = useI18n()
  const percent = Math.min(100, Math.round((confirmed / Math.max(needed, 1)) * 100))
  const full = confirmed >= needed
  return (
    <div className="progress-wrap">
      <div className="progress-label">
        <span>{full ? t('Команда собрана') : t('Набрано волонтёров')}</span>
        <span><b>{confirmed}</b> {t('из')} {needed}</span>
      </div>
      <div className={`hh-progress${full ? ' full' : ''}`}><div style={{ width: `${percent}%` }} /></div>
    </div>
  )
}
