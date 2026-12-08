import { Route, Routes } from 'react-router-dom'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import RequireAuth from './components/RequireAuth'
import Home from './pages/Home'
import Login from './pages/Login'
import MyHours from './pages/MyHours'
import MyResponses from './pages/MyResponses'
import MyTasks from './pages/MyTasks'
import NotFound from './pages/NotFound'
import Profile from './pages/Profile'
import Register from './pages/Register'
import TaskCreate from './pages/TaskCreate'
import TaskDetail from './pages/TaskDetail'
import TaskList from './pages/TaskList'

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container py-4 py-md-5">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/tasks" element={<TaskList />} />
          <Route path="/tasks/new" element={<RequireAuth role="ngo"><TaskCreate /></RequireAuth>} />
          <Route path="/tasks/:id" element={<TaskDetail />} />
          <Route path="/my/tasks" element={<RequireAuth role="ngo"><MyTasks /></RequireAuth>} />
          <Route path="/my/responses" element={<RequireAuth role="volunteer"><MyResponses /></RequireAuth>} />
          <Route path="/my/hours" element={<RequireAuth role="volunteer"><MyHours /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
