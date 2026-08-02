import { createContext, useContext, useState, useCallback } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ss_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('ss_token'))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const login = useCallback(async (email, password) => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.post('/auth/login', { email, password })
      const { token, user } = data

      setCurrentUser(user)
      setIsAuthenticated(true)
      localStorage.setItem('ss_user', JSON.stringify(user))
      localStorage.setItem('ss_token', token)

      return user
    } catch (err) {
      const message = err?.message || 'Login failed. Please check your credentials.'
      setError(message)
      throw new Error(message)
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    setCurrentUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem('ss_user')
    localStorage.removeItem('ss_token')
  }, [])

  return (
    <AuthContext.Provider value={{ currentUser, isAuthenticated, loading, error, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}