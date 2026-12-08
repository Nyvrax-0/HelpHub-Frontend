import { Link } from 'react-router-dom'
import { formatDateTime } from '../utils/format'
import { TaskBadge } from './Badges'

export default function TaskCard({ task, showStatus = false }) {
  return (
    <div className="card shadow-sm mb-3">
      <div className="card-body">
        <h3 className="h5 card-title mb-1">
          <Link to={`/tasks/${task.id}`}>{task.title}</Link>
        </h3>
        <p className="text-muted small mb-2">
          {task.city} · {formatDateTime(task.starts_at)} · нужно волонтёров: {task.volunteers_needed} · подтверждено:{' '}
          {task.confirmed_count}
          {showStatus && (
            <>
              {' '}· <TaskBadge status={task.status} />
            </>
          )}
          {task.pending_count > 0 && (
            <span className="badge bg-warning text-dark ms-2">новых откликов: {task.pending_count}</span>
          )}
        </p>
        <p className="card-text mb-0 text-truncate">{task.description}</p>
      </div>
    </div>
  )
}
