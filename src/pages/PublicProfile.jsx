import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { errorText } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import Avatar from '../components/Avatar'
import BadgeGrid from '../components/BadgeGrid'
import { ErrorAlert, Loading } from '../components/Feedback'
import { ReviewList } from '../components/Reviews'
import Stars, { RatingLine } from '../components/Stars'
import { TaskGrid } from '../components/TaskCard'
import { useI18n } from '../i18n/context'
import { formatHours, formatLongDate, isPast } from '../utils/format'

export default function PublicProfile() {
  const { id } = useParams()
  const { user } = useAuth()
  const { t, locale } = useI18n()
  const [profile, setProfile] = useState(null)
  const [tasks, setTasks] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setProfile(null)
    api.get(`/users/${id}/`)
      .then(({ data }) => {
        if (!active) return
        setProfile(data)
        if (data.role === 'ngo') api.get('/tasks/', { params: { ngo: id } }).then((r) => active && setTasks(r.data.results.filter((task) => !isPast(task.starts_at))))
      })
      .catch((err) => active && setError(err.response?.status === 404 ? t('Профиль не найден.') : errorText(err)))
    return () => { active = false }
  }, [id, t])

  if (error) return <ErrorAlert>{error}</ErrorAlert>
  if (!profile) return <Loading />

  const isNgo = profile.role === 'ngo'
  const s = profile.stats
  const tiles = isNgo
    ? [
        ['calendar-check', s.tasks_total, t('задач опубликовано')],
        ['megaphone', s.tasks_open, t('открытых сейчас')],
        ['people', s.volunteers, t('волонтёров помогли')],
        ['clock-history', formatHours(s.hours), t('часов отработано')],
      ]
    : [
        ['clock-history', formatHours(s.hours), t('часов отработано')],
        ['patch-check', s.tasks_done, t('задач выполнено')],
        ['award', profile.badges.filter((b) => b.earned).length, t('бейджей')],
        ['star', profile.rating.avg ? profile.rating.avg.toLocaleString('ru-RU') : '—', t('средняя оценка')],
      ]

  return (
    <div className="d-grid gap-4">
      <div className="hh-card profile-hero">
        <div className="profile-cover" />
        <div className="hh-card-body pt-0">
          <div className="d-flex flex-wrap align-items-start gap-3 profile-head">
            <Avatar user={profile} size="avatar-xl" />
            <div className="flex-grow-1">
              <h1 className="h2 mb-1">{profile.username}</h1>
              <div className="d-flex flex-wrap align-items-center gap-2">
                <span className="pill"><i className={`bi bi-${isNgo ? 'building' : 'person-heart'}`} />{isNgo ? t('НКО') : t('Волонтёр')}</span>
                {profile.city && <span className="text-muted"><i className="bi bi-geo-alt me-1" />{profile.city}</span>}
                <span className="text-muted small">{t('на HelpHub с {date}', { date: formatLongDate(profile.date_joined, locale) })}</span>
              </div>
            </div>
            {user?.id === profile.id && <Link className="btn btn-soft" to="/profile"><i className="bi bi-pencil" />{t('Редактировать')}</Link>}
          </div>
          {profile.about && <p className="description mt-3 mb-0">{profile.about}</p>}
          {profile.website && (
            <a className="d-inline-block mt-2" href={profile.website} target="_blank" rel="noreferrer">
              <i className="bi bi-globe2 me-1" />{profile.website.replace(/^https?:\/\//, '')}
            </a>
          )}
          <div className="mt-3 d-flex align-items-center gap-2">
            {profile.rating.count > 0 && <Stars value={profile.rating.avg} />}
            <RatingLine rating={profile.rating} />
          </div>
        </div>
      </div>

      <div className="row g-3">
        {tiles.map(([icon, value, label]) => (
          <div className="col-6 col-lg-3" key={label}>
            <div className="hh-card hh-card-body stat-tile">
              <i className={`bi bi-${icon}`} />
              <b>{value}</b>
              <span>{label}</span>
            </div>
          </div>
        ))}
      </div>

      {!isNgo && (
        <div className="hh-card hh-card-body">
          <h2 className="section-title"><i className="bi bi-award" />{t('Бейджи')}</h2>
          <BadgeGrid badges={profile.badges} />
        </div>
      )}

      {isNgo && (
        <div>
          <h2 className="section-title"><i className="bi bi-grid" />{t('Задачи организации')}</h2>
          {!tasks && <Loading cards={3} />}
          {tasks && tasks.length === 0 && <div className="hh-card empty"><i className="bi bi-calendar2" />{t('Сейчас открытых задач нет.')}</div>}
          {tasks && tasks.length > 0 && <TaskGrid tasks={tasks} />}
        </div>
      )}

      <div className="hh-card hh-card-body">
        <h2 className="section-title"><i className="bi bi-chat-quote" />{t('Отзывы')}</h2>
        <ReviewList reviews={profile.reviews} />
      </div>
    </div>
  )
}
