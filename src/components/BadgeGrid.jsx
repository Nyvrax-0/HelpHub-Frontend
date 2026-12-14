import { useI18n } from '../i18n/context'
import { BADGE_INFO } from '../utils/badges'
import { formatHours } from '../utils/format'


export default function BadgeGrid({ badges, compact = false }) {
  const { t } = useI18n()
  const list = compact ? badges.filter((b) => b.earned) : badges
  if (!list.length) return <p className="text-muted mb-0">{t('Бейджей пока нет — они появятся после первой задачи.')}</p>
  return (
    <div className="badge-grid">
      {list.map((b) => {
        const info = BADGE_INFO[b.code] || { icon: 'award', title: b.code, text: '' }
        const percent = Math.round((b.progress / b.goal) * 100)
        return (
          <div key={b.code} className={`hh-badge${b.earned ? ' earned' : ''}`} title={t(info.text)}>
            <div className="hh-badge-icon"><i className={`bi bi-${info.icon}`} /></div>
            <div className="hh-badge-title">{t(info.title)}</div>
            <div className="hh-badge-text">{t(info.text)}</div>
            {!b.earned && (
              <div className="hh-badge-progress">
                <div className="hh-progress"><div style={{ width: `${percent}%` }} /></div>
                <small>{b.kind === 'hours' ? formatHours(b.progress) : b.progress} / {b.goal}</small>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
