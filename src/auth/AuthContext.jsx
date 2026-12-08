// Кто сейчас вошёл. Доступно во всех компонентах через useAuth().
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api, { tokens } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(tokens.access)) // пока грузим профиль — не показываем «войдите»

  const loadMe = useCallback(async () => {
    const { data } = await api.get('/auth/me/')
    setUser(data)
    return data
  }, [])

  // при открытии сайта: если токен уже есть — подгружаем профиль
  useEffect(() => {
    if (!tokens.access) return
    loadMe()
      .catch(() => tokens.clear())
      .finally(() => setLoading(false))
  }, [loadMe])

  // если токены протухли (client.js) — разлогиниваем
  useEffect(() => {
    const onLogout = () => setUser(null)
    window.addEventListener('helphub:logout', onLogout)
    return () => window.removeEventListener('helphub:logout', onLogout)
  }, [])

  const login = async (username, password) => {
    const { data } = await api.post('/auth/login/', { username, password })
    tokens.save(data)
    return loadMe()
  }

  const register = async (form) => {
    await api.post('/auth/register/', form)
    return login(form.username, form.password) // сразу входим после регистрации
  }

  const logout = () => {
    tokens.clear()
    setUser(null)
  }

  const value = {
    user,
    setUser,
    loading,
    login,
    register,
    logout,
    isNgo: user?.role === 'ngo',
    isVolunteer: user?.role === 'volunteer',
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
