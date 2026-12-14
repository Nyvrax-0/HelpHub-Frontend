import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import api, { errorText } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import Avatar from '../components/Avatar'
import { ResponseBadge, TaskBadge } from '../components/Badges'
import Cover from '../components/Cover'
import { ErrorAlert, Loading, SuccessAlert } from '../components/Feedback'
import LocationPicker from '../components/map/LocationPicker'
import TaskLocation from '../components/map/TaskLocation'
import PhotoGallery from '../components/PhotoGallery'
import PhotoManager from '../components/PhotoManager'
import { ReviewForm } from '../components/Reviews'
import { RatingLine } from '../components/Stars'
import VolunteerProgress from '../components/VolunteerProgress'
import { useI18n } from '../i18n/context'
import { formatDateTime, formatHours, isPast } from '../utils/format'

export default function TaskDetail() {
  const { id } = useParams()
  const { user, isVolunteer } = useAuth()
  const { t, pick } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()

  const [task, setTask] = useState(null)
  const [myResponse, setMyResponse] = useState(null) // отклик текущего волонтёра на эту задачу
  const [responses, setResponses] = useState([]) // отклики для НКО-автора
  const [error, setError] = useState('')
  const [flash, setFlash] = useState(location.state?.flash || '')
  const [busy, setBusy] = useState(false)
  const [editPoint, setEditPoint] = useState(null) // НКО меняет точку на карте: {latitude, longitude} | null

  const isOwner = Boolean(user && task && task.ngo.id === user.id)

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/tasks/${id}/`)
      setTask(data)
      if (user?.role === 'volunteer') {
        const r = await api.get('/responses/', { params: { task: id } })
        setMyResponse(r.data.results[0] || null)
      } else if (user && data.ngo.id === user.id) {
        const r = await api.get(`/tasks/${id}/responses/`)
        setResponses(r.data)
      }
    } catch (err) {
      setError(err.response?.status === 404 ? t('Задача не найдена.') : errorText(err))
    }
  }, [id, user, t])

  useEffect(() => {
    load()
  }, [load])

  // общий обработчик кнопок: выполнить запрос, показать сообщение, обновить данные
  const act = async (request, successText) => {
    setBusy(true)
    setError('')
    setFlash('')
    try {
      await request()
      setFlash(successText)
      await load()
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const deleteTask = async () => {
    if (!window.confirm(t('Удалить задачу вместе со всеми откликами и фото? Это нельзя отменить.'))) return
    try {
      await api.delete(`/tasks/${id}/`)
      navigate('/my/tasks', { replace: true })
    } catch (err) {
      setError(errorText(err))
    }
  }

  const savePoint = () => act(async () => {
    await api.patch(`/tasks/${id}/`, editPoint?.latitude ? editPoint : { latitude: null, longitude: null })
    setEditPoint(null)
  }, t('Точка на карте сохранена.'))

  if (error && !task) return <ErrorAlert>{error}</ErrorAlert>
  if (!task) return <Loading />

  const started = isPast(task.starts_at)
  const full = task.confirmed_count >= task.volunteers_needed
  const activeResponse = myResponse && myResponse.status !== 'cancelled' ? myResponse : null
  const canReviewNgo = isVolunteer && started && myResponse?.status === 'confirmed'

  return (
    <>
      <Link className="btn btn-soft btn-sm mb-4" to="/tasks"><i className="bi bi-arrow-left" />{t('Все задачи')}</Link>
      <SuccessAlert>{flash}</SuccessAlert>
      <ErrorAlert>{error}</ErrorAlert>

      <div className="row g-4">
        {/* ---------- левая колонка ---------- */}
        <div className="col-lg-8 d-grid gap-4">
          <div>
            {task.photos.length > 0 ? (
              <PhotoGallery photos={task.photos} title={pick(task, 'title')} />
            ) : (
              <div className="rounded-4 overflow-hidden"><Cover task={task} /></div>
            )}
          </div>

          <div className="hh-card hh-card-body">
            <div className="d-flex flex-wrap gap-2 mb-3">
              <TaskBadge status={task.status} />
              {started && <span className="badge bg-secondary">{t('Уже началась')}</span>}
              {full && !started && <span className="badge bg-success">{t('Команда собрана')}</span>}
            </div>
            <h1 className="task-title mb-3">{pick(task, 'title')}</h1>
            <p className="description mb-0">{pick(task, 'description')}</p>
          </div>

          <TaskLocation
            task={task}
            action={isOwner && !editPoint && (
              <button className="btn btn-soft btn-sm" onClick={() => setEditPoint(task.latitude ? { latitude: task.latitude, longitude: task.longitude } : {})}>
                <i className="bi bi-pin-map" />{task.latitude ? t('Изменить точку') : t('Отметить на карте')}
              </button>
            )}
          >
            {editPoint && (
              <>
                <LocationPicker value={editPoint} onChange={(v) => setEditPoint(v || {})} address={task.address} city={task.city} />
                <div className="d-flex gap-2 mt-3">
                  <button className="btn btn-primary btn-sm" disabled={busy} onClick={savePoint}><i className="bi bi-check-lg" />{t('Сохранить')}</button>
                  <button className="btn btn-soft btn-sm" onClick={() => setEditPoint(null)}>{t('Отмена')}</button>
                </div>
              </>
            )}
          </TaskLocation>

          {isOwner && <PhotoManager task={task} onChange={load} />}

          {isOwner && (
            <div className="hh-card hh-card-body">
              <h2 className="section-title"><i className="bi bi-people" />{t('Отклики')}
                <span className="badge bg-light text-dark ms-1">{responses.length}</span>
              </h2>
              {started && (
                <p className="text-muted small">{t('Задача уже началась: отметьте, кто пришёл, сколько часов отработал, и оставьте отзыв.')}</p>
              )}
              {responses.length === 0 && <p className="text-muted mb-0">{t('Пока никто не откликнулся.')}</p>}
              {responses.map((r) => (
                <div key={r.id} className="response-row">
                  <div className="response-person">
                    <Link to={`/users/${r.volunteer.id}`}><Avatar user={r.volunteer} /></Link>
                    <div>
                      <div className="fw-bold d-flex flex-wrap align-items-center gap-2">
                        <Link to={`/users/${r.volunteer.id}`} className="text-body">{r.volunteer.username}</Link>
                        <ResponseBadge status={r.status} />
                        <RatingLine rating={r.volunteer.rating} />
                      </div>
                      <div className="contacts">
                        {[r.volunteer.email, r.volunteer.phone, r.volunteer.city].filter(Boolean).join(' · ')}
                      </div>
                      {r.hours && (
                        <div className="small mt-1">
                          {r.hours.attended
                            ? <><i className="bi bi-check2-circle text-success me-1" />{t('пришёл')} · {formatHours(r.hours.hours)} {t('ч')}</>
                            : <><i className="bi bi-x-circle text-danger me-1" />{t('не пришёл')}</>}
                        </div>
                      )}
                      {started && r.status === 'confirmed' && (
                        <ReviewForm responseId={r.id} existing={r.reviews.by_ngo} label={t('Отзыв о волонтёре')} onSaved={load} />
                      )}
                    </div>
                  </div>
                  {!started && (
                    <div className="d-flex gap-2">
                      {r.status === 'pending' && (
                        <button className="btn btn-success btn-sm" disabled={busy}
                          onClick={() => act(() => api.post(`/responses/${r.id}/confirm/`), t('Волонтёр {name} подтверждён.', { name: r.volunteer.username }))}>
                          <i className="bi bi-check-lg" />{t('Подтвердить')}
                        </button>
                      )}
                      {['pending', 'confirmed'].includes(r.status) && (
                        <button className="btn btn-outline-danger btn-sm" disabled={busy}
                          onClick={() => act(() => api.post(`/responses/${r.id}/reject/`), t('Отклик {name} отклонён.', { name: r.volunteer.username }))}>
                          {t('Отклонить')}
                        </button>
                      )}
                    </div>
                  )}
                  {started && r.status === 'confirmed' && (
                    <HoursForm response={r} busy={busy}
                      onSave={(body) => act(() => api.post(`/responses/${r.id}/hours/`, body), t('Часы {name} сохранены.', { name: r.volunteer.username }))} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ---------- правая колонка ---------- */}
        <div className="col-lg-4">
          <div className="hh-card hh-card-body sidebar">
            <ul className="info-list">
              <li>
                <span className="info-icon"><i className="bi bi-calendar-event" /></span>
                <div><small>{t('Когда')}</small><span>{formatDateTime(task.starts_at)}</span></div>
              </li>
              <li>
                <span className="info-icon"><i className="bi bi-geo-alt" /></span>
                <div><small>{t('Где')}</small><span>{[task.address, task.city].filter(Boolean).join(', ')}</span></div>
              </li>
              <li>
                <Link to={`/users/${task.ngo.id}`}><Avatar user={{ ...task.ngo, role: 'ngo' }} /></Link>
                <div>
                  <small>{t('Организация')}</small>
                  <Link to={`/users/${task.ngo.id}`} className="fw-semibold text-body">{task.ngo.username} <i className="bi bi-chevron-right small" /></Link>
                </div>
              </li>
            </ul>
            <VolunteerProgress confirmed={task.confirmed_count} needed={task.volunteers_needed} />

            {/* ---- блок волонтёра ---- */}
            {isVolunteer && (
              <div className="mt-4">
                {activeResponse || myResponse?.status === 'rejected' ? (
                  <div className="d-grid gap-2">
                    <div className="d-flex align-items-center justify-content-between">
                      <span className="text-muted">{t('Ваш отклик')}</span>
                      <ResponseBadge status={myResponse.status} />
                    </div>
                    {myResponse.hours && (
                      <div className="text-muted small">
                        {myResponse.hours.attended
                          ? t('Отработано {h} ч', { h: formatHours(myResponse.hours.hours) })
                          : t('Отмечено: не пришёл')}
                      </div>
                    )}
                    {activeResponse && !started && (
                      <button className="btn btn-outline-danger" disabled={busy}
                        onClick={() => act(() => api.post(`/responses/${myResponse.id}/cancel/`), t('Отклик отменён.'))}>
                        {t('Отменить отклик')}
                      </button>
                    )}
                    {canReviewNgo && (
                      <div className="mt-2 pt-3 border-top">
                        <ReviewForm responseId={myResponse.id} existing={myResponse.reviews.by_volunteer}
                          label={t('Как всё прошло? Оцените организацию')} onSaved={load} />
                      </div>
                    )}
                  </div>
                ) : task.status !== 'open' || started ? (
                  <p className="text-muted mb-0"><i className="bi bi-lock me-1" />{t('Задача закрыта.')}</p>
                ) : full ? (
                  <p className="text-muted mb-0"><i className="bi bi-people-fill me-1" />{t('Волонтёров уже набрали.')}</p>
                ) : (
                  <button className="btn btn-accent btn-lg w-100" disabled={busy}
                    onClick={() => act(() => api.post(`/tasks/${id}/respond/`), t('Вы откликнулись! НКО скоро ответит.'))}>
                    <i className="bi bi-hand-thumbs-up" />{t('Откликнуться')}
                  </button>
                )}
              </div>
            )}

            {!user && !started && task.status === 'open' && (
              <div className="mt-4 d-grid gap-2">
                <Link className="btn btn-accent btn-lg" to="/login" state={{ from: location.pathname }}>
                  <i className="bi bi-hand-thumbs-up" />{t('Откликнуться')}
                </Link>
                <span className="text-muted small text-center">{t('Нужно войти как волонтёр')}</span>
              </div>
            )}

            {/* ---- управление задачей для автора ---- */}
            {isOwner && (
              <div className="mt-4 d-grid gap-2">
                <button className="btn btn-soft" disabled={busy}
                  onClick={() => act(
                    () => api.patch(`/tasks/${id}/`, { status: task.status === 'open' ? 'closed' : 'open' }),
                    task.status === 'open' ? t('Задача закрыта.') : t('Задача снова открыта.'),
                  )}>
                  <i className={`bi bi-${task.status === 'open' ? 'lock' : 'unlock'}`} />
                  {task.status === 'open' ? t('Закрыть набор') : t('Открыть снова')}
                </button>
                <button className="btn btn-outline-danger" onClick={deleteTask}><i className="bi bi-trash3" />{t('Удалить задачу')}</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

// Маленькая форма «пришёл / сколько часов» для одного волонтёра
function HoursForm({ response, busy, onSave }) {
  const { t } = useI18n()
  const [attended, setAttended] = useState(response.hours ? response.hours.attended : true)
  const [hours, setHours] = useState(response.hours ? String(Number(response.hours.hours)) : '')

  const submit = (e) => {
    e.preventDefault()
    onSave({ attended, hours: attended ? hours || null : null })
  }

  return (
    <form onSubmit={submit} className="d-flex align-items-center gap-2">
      <div className="form-check m-0">
        <input className="form-check-input" type="checkbox" id={`att-${response.id}`}
          checked={attended} onChange={(e) => setAttended(e.target.checked)} />
        <label className="form-check-label" htmlFor={`att-${response.id}`}>{t('пришёл')}</label>
      </div>
      <input className="form-control form-control-sm" style={{ width: '5.5rem' }} type="number" min="0" max="24" step="0.5"
        placeholder={t('часы')} aria-label={t('Часов')} disabled={!attended} value={hours} onChange={(e) => setHours(e.target.value)} />
      <button className="btn btn-primary btn-sm" disabled={busy}>{response.hours ? t('Изменить') : t('Сохранить')}</button>
    </form>
  )
}
