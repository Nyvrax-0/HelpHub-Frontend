import { useI18n } from '../i18n/context'

// Кнопки «Назад / Дальше» для списков с пагинацией DRF ({count, next, previous, results})
export default function Pagination({ page, data, onChange }) {
  const { t } = useI18n()
  if (!data || (!data.next && !data.previous)) return null
  return (
    <nav className="d-flex justify-content-between align-items-center mt-4">
      <button className="btn btn-soft btn-sm" disabled={!data.previous} onClick={() => onChange(page - 1)}>
        <i className="bi bi-arrow-left" />{t('Назад')}
      </button>
      <span className="text-muted small">{t('Страница {page} · всего {count}', { page, count: data.count })}</span>
      <button className="btn btn-soft btn-sm" disabled={!data.next} onClick={() => onChange(page + 1)}>
        {t('Дальше')}<i className="bi bi-arrow-right ms-1 me-0" />
      </button>
    </nav>
  )
}
