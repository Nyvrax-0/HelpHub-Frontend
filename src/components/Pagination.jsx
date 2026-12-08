// Кнопки «Назад / Дальше» для списков с пагинацией DRF ({count, next, previous, results})
export default function Pagination({ page, data, onChange }) {
  if (!data || (!data.next && !data.previous)) return null
  return (
    <nav className="d-flex justify-content-between align-items-center mt-3">
      <button className="btn btn-outline-primary btn-sm" disabled={!data.previous} onClick={() => onChange(page - 1)}>
        ← Назад
      </button>
      <span className="text-muted small">Страница {page} · всего {data.count}</span>
      <button className="btn btn-outline-primary btn-sm" disabled={!data.next} onClick={() => onChange(page + 1)}>
        Дальше →
      </button>
    </nav>
  )
}
