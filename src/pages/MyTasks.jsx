import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorText } from '../api/client'
import { Empty, ErrorAlert, Loading, PageHead } from '../components/Feedback'
import Pagination from '../components/Pagination'
import { TaskGrid } from '../components/TaskCard'

export default function MyTasks() {
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/tasks/my/', { params: { page } })
      .then(({ data }) => setData(data))
      .catch((err) => setError(errorText(err)))
  }, [page])

  return (
    <>
      <PageHead title="Мои задачи" subtitle="Задачи вашей организации, отклики и часы волонтёров">
        <Link className="btn btn-primary" to="/tasks/new"><i className="bi bi-plus-lg" />Создать задачу</Link>
      </PageHead>
      <ErrorAlert>{error}</ErrorAlert>
      {!data && !error && <Loading cards={3} />}
      {data && data.results.length === 0 && (
        <Empty icon="folder-plus">Вы ещё не создали ни одной задачи. <Link to="/tasks/new">Создать первую</Link></Empty>
      )}
      {data && <TaskGrid tasks={data.results} showStatus />}
      <Pagination page={page} data={data} onChange={setPage} />
    </>
  )
}
