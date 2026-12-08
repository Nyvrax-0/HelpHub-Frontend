import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import api, { errorText } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { ResponseBadge, TaskBadge } from '../components/Badges'
import { ErrorAlert, Loading } from '../components/Feedback'
import { formatDateTime, formatHours, isPast } from '../utils/format'

export default function TaskDetail() {
  const { id } = useParams()
  const { user, isVolunteer } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [task, setTask] = useState(null)
  const [myResponse, setMyResponse] = useState(null) // отклик текущего волонтёра на эту задачу
  const [responses, setResponses] = useState([]) // отклики для НКО-автора
  const [error, setError] = useState('')
  const [flash, setFlash] = useState(location.state?.flash || '')
  const [busy, setBusy] = useState(false)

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
      setError(err.response?.status === 404 ? 'Задача не найдена.' : errorText(err))
    }
  }, [id, user])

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
    if (!window.confirm('Удалить задачу вместе со всеми откликами? Это нельзя отменить.')) return
    try {
      await api.delete(`/tasks/${id}/`)
      navigate('/my/tasks', { replace: true })
    } catch (err) {
      setError(errorText(err))
    }
  }

  if (error && !task) return <ErrorAlert>{error}</ErrorAlert>
  if (!task) return <Loading />

  const started = isPast(task.starts_at)
  const full = task.confirmed_count >= task.volunteers_needed
  const activeResponse = myResponse && myResponse.status !== 'cancelled' ? myResponse : null

  return (
    <>
      {flash && <div className="alert alert-success">{flash}</div>}
      <ErrorAlert>{error}</ErrorAlert>

      <div className="card shadow-sm"><div className="card-body p-4">
        <TaskBadge status={task.status} />
        <h1 className="h3 mt-2">{task.title}</h1>
        <dl className="row mb-3">
          <dt className="col-sm-4">НКО</dt><dd className="col-sm-8">{task.ngo.username}</dd>
          <dt className="col-sm-4">Город</dt><dd className="col-sm-8">{task.city}</dd>
          {task.address && (<><dt className="col-sm-4">Адрес</dt><dd className="col-sm-8">{task.address}</dd></>)}
          <dt className="col-sm-4">Начало</dt><dd className="col-sm-8">{formatDateTime(task.starts_at)}</dd>
          <dt className="col-sm-4">Нужно волонтёров</dt>
          <dd className="col-sm-8">{task.volunteers_needed} (подтверждено: {task.confirmed_count})</dd>
        </dl>
        <p className="mb-0" style={{ whiteSpace: 'pre-line' }}>{task.description}</p>

        {/* ---- блок волонтёра ---- */}
        {isVolunteer && (
          <div className="border-top mt-3 pt-3">
            {activeResponse || myResponse?.status === 'rejected' ? (
              <div className="d-flex flex-wrap align-items-center gap-3">
                <span>Ваш отклик: <ResponseBadge status={myResponse.status} /></span>
                {myResponse.hours && (
                  <span className="text-muted">
                    {myResponse.hours.attended ? `отработано ${formatHours(myResponse.hours.hours)} ч` : 'отмечено: не пришёл'}
                  </span>
                )}
                {activeResponse && !started && (
                  <button className="btn btn-outline-danger" disabled={busy}
                    onClick={() => act(() => api.post(`/responses/${myResponse.id}/cancel/`), 'Отклик отменён.')}>
                    Отменить отклик
                  </button>
                )}
              </div>
            ) : task.status !== 'open' || started ? (
              <p className="text-muted mb-0">Задача закрыта.</p>
            ) : full ? (
              <p className="text-muted mb-0">Волонтёров уже набрали.</p>
            ) : (
              <button className="btn btn-success btn-lg" disabled={busy}
                onClick={() => act(() => api.post(`/tasks/${id}/respond/`), 'Вы откликнулись! НКО скоро ответит.')}>
                Откликнуться
              </button>
            )}
          </div>
        )}

        {!user && (
          <div className="border-top mt-3 pt-3">
            <Link to="/login" state={{ from: location.pathname }}>Войдите как волонтёр</Link>, чтобы откликнуться.
          </div>
        )}

        {/* ---- управление задачей для автора ---- */}
        {isOwner && (
          <div className="border-top mt-3 pt-3 d-flex flex-wrap gap-2">
            <button className="btn btn-outline-secondary btn-sm" disabled={busy}
              onClick={() => act(
                () => api.patch(`/tasks/${id}/`, { status: task.status === 'open' ? 'closed' : 'open' }),
                task.status === 'open' ? 'Задача закрыта.' : 'Задача снова открыта.',
              )}>
              {task.status === 'open' ? 'Закрыть задачу' : 'Открыть снова'}
            </button>
            <button className="btn btn-outline-danger btn-sm" onClick={deleteTask}>Удалить</button>
          </div>
        )}
      </div></div>

      {/* ---- отклики для НКО-автора ---- */}
      {isOwner && (
        <div className="card shadow-sm mt-4"><div className="card-body p-4">
          <h2 className="h5 mb-3">Отклики</h2>
          {started && <p className="text-muted small">Задача уже началась: отметьте, кто пришёл и сколько часов отработал.</p>}
          {responses.length === 0 && <p className="text-muted mb-0">Пока никто не откликнулся.</p>}
          {responses.map((r) => (
            <div key={r.id} className="d-flex flex-wrap justify-content-between align-items-center border-bottom py-2 gap-2">
              <div>
                <strong>{r.volunteer.username}</strong>{' '}
                <span className="text-muted small">
                  {[r.volunteer.email, r.volunteer.phone, r.volunteer.city].filter(Boolean).join(' · ')}
                </span>
                <div>
                  <ResponseBadge status={r.status} />
                  {r.hours && (
                    <span className="small ms-2">
                      {r.hours.attended ? `пришёл · ${formatHours(r.hours.hours)} ч` : 'не пришёл'}
                    </span>
                  )}
                </div>
              </div>
              {!started && (
                <div className="d-flex gap-2">
                  {r.status === 'pending' && (
                    <button className="btn btn-success btn-sm" disabled={busy}
                      onClick={() => act(() => api.post(`/responses/${r.id}/confirm/`), `Волонтёр ${r.volunteer.username} подтверждён.`)}>
                      Подтвердить
                    </button>
                  )}
                  {['pending', 'confirmed'].includes(r.status) && (
                    <button className="btn btn-outline-danger btn-sm" disabled={busy}
                      onClick={() => act(() => api.post(`/responses/${r.id}/reject/`), `Отклик ${r.volunteer.username} отклонён.`)}>
                      Отклонить
                    </button>
                  )}
                </div>
              )}
              {started && r.status === 'confirmed' && (
                <HoursForm response={r} busy={busy}
                  onSave={(body) => act(() => api.post(`/responses/${r.id}/hours/`, body), `Часы ${r.volunteer.username} сохранены.`)} />
              )}
            </div>
          ))}
        </div></div>
      )}

      <Link className="btn btn-link mt-3 ps-0" to="/tasks">← Ко всем задачам</Link>
    </>
  )
}

// Маленькая форма «пришёл / сколько часов» для одного волонтёра
function HoursForm({ response, busy, onSave }) {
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
        <label className="form-check-label" htmlFor={`att-${response.id}`}>пришёл</label>
      </div>
      <input className="form-control form-control-sm" style={{ width: '5.5rem' }} type="number" min="0" max="24" step="0.5"
        placeholder="часы" aria-label="Часов" disabled={!attended} value={hours} onChange={(e) => setHours(e.target.value)} />
      <button className="btn btn-primary btn-sm" disabled={busy}>{response.hours ? 'Изменить' : 'Сохранить'}</button>
    </form>
  )
}
