import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="hh-footer">
      <div className="container d-flex flex-wrap justify-content-between gap-3">
        <span>
          <i className="bi bi-heart-fill text-danger me-1" /> HelpHub — НКО и волонтёры рядом
        </span>
        <span className="d-flex gap-3">
          <Link to="/tasks" className="text-muted">Задачи</Link>
          <Link to="/register" className="text-muted">Стать волонтёром</Link>
        </span>
      </div>
    </footer>
  )
}
