// Мелкие общие компоненты: загрузка, ошибка, пустой список
export function Loading() {
  return (
    <div className="text-center py-5 text-muted">
      <div className="spinner-border spinner-border-sm me-2" role="status" />
      Загрузка…
    </div>
  )
}

export function ErrorAlert({ children }) {
  if (!children) return null
  return <div className="alert alert-danger">{children}</div>
}

export function Empty({ children }) {
  return <p className="text-muted">{children}</p>
}
