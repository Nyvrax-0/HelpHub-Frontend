import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/context'

export default function Footer() {
  const { t } = useI18n()
  return (
    <footer className="hh-footer">
      <div className="container d-flex flex-wrap justify-content-between gap-3">
        <span>
          <i className="bi bi-heart-fill text-danger me-1" /> HelpHub — {t('НКО и волонтёры рядом')}
        </span>
        <span className="d-flex gap-3">
          <Link to="/tasks" className="text-muted">{t('Задачи')}</Link>
          <Link to="/register" className="text-muted">{t('Стать волонтёром')}</Link>
        </span>
      </div>
    </footer>
  )
}
