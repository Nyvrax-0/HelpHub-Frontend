import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorText } from '../api/client'
import { Empty, ErrorAlert, Loading } from '../components/Feedback'
import Pagination from '../components/Pagination'
import TaskCard from '../components/TaskCard'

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
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Мои задачи</h1>
        <Link className="btn btn-primary" to="/tasks/new">Создать задачу</Link>
      </div>
      <ErrorAlert>{error}</ErrorAlert>
      {!data && !error && <Loading />}
      {data && data.results.length === 0 && <Empty>Вы ещё не создали ни одной задачи.</Empty>}
      {data?.results.map((task) => <TaskCard key={task.id} task={task} showStatus />)}
      <Pagination page={page} data={data} onChange={setPage} />
    </>
  )
}
