import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="text-center py-5">
      <h1 className="h3">Страница не найдена</h1>
      <Link to="/">На главную</Link>
    </div>
  )
}
