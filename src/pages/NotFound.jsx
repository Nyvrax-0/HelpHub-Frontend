import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/context'

export default function NotFound() {
  const { t } = useI18n()
  return (
    <div className="hh-card empty py-5">
      <i className="bi bi-signpost-split" />
      <h1 className="h3 text-body">{t('Страница не найдена')}</h1>
      <p>{t('Возможно, задачу удалили или ссылка с ошибкой.')}</p>
      <Link className="btn btn-primary" to="/">{t('На главную')}</Link>
    </div>
  )
}
