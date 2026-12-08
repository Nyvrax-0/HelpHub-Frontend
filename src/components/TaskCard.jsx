import { Link } from 'react-router-dom'
import { formatDateTime } from '../utils/format'
import { TaskBadge } from './Badges'
import Cover from './Cover'
import VolunteerProgress from './VolunteerProgress'

export default function TaskCard({ task, showStatus = false }) {
  const photos = task.photos?.length || 0
  return (
    <Link to={`/tasks/${task.id}`} className="hh-card task-card">
      <Cover task={task}>
        <div className="cover-top">
          <span className="pill pill-light"><i className="bi bi-geo-alt-fill text-danger" />{task.city}</span>
          {showStatus && <TaskBadge status={task.status} />}
        </div>
        {photos > 0 && (
          <span className="pill pill-light photo-count"><i className="bi bi-images" />{photos}</span>
        )}
      </Cover>
      <div className="body">
        <div className="meta">
          <span><i className="bi bi-calendar-event" />{formatDateTime(task.starts_at)}</span>
          <span><i className="bi bi-building" />{task.ngo.username}</span>
        </div>
        <h3>{task.title}</h3>
        <p className="desc">{task.description}</p>
        {task.pending_count > 0 && (
          <span className="pill pill-accent align-self-start">
            <i className="bi bi-bell-fill" />Новых откликов: {task.pending_count}
          </span>
        )}
        <VolunteerProgress confirmed={task.confirmed_count} needed={task.volunteers_needed} />
      </div>
    </Link>
  )
}

export function TaskGrid({ tasks, showStatus }) {
  return (
    <div className="row g-4">
      {tasks.map((task) => (
        <div className="col-sm-6 col-lg-4" key={task.id}>
          <TaskCard task={task} showStatus={showStatus} />
        </div>
      ))}
    </div>
  )
}
