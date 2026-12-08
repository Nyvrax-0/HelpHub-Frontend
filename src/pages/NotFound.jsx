import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="hh-card empty py-5">
      <i className="bi bi-signpost-split" />
      <h1 className="h3 text-body">Страница не найдена</h1>
      <p>Возможно, задачу удалили или ссылка с ошибкой.</p>
      <Link className="btn btn-primary" to="/">На главную</Link>
    </div>
  )
}
