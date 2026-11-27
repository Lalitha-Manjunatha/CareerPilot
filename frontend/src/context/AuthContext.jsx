import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../utils/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  // On mount: check for stored token and validate it
  useEffect(() => {
    const token = localStorage.getItem('cp_token')
    if (!token) {
      setLoading(false)
      return
    }
    // Verify token by fetching current user
    api.get('/auth/me')
      .then(data => setUser(data))
      .catch(() => localStorage.removeItem('cp_token'))
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const formData = new URLSearchParams()
    formData.append('username', email)
    formData.append('password', password)

    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
    })

    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      throw new Error(err.detail || 'Login failed. Please check your credentials.')
    }

    const data = await response.json()
    localStorage.setItem('cp_token', data.access_token)

    // Fetch user profile
    const userData = await api.get('/auth/me')
    setUser(userData)
    return userData
  }, [])

  const signup = useCallback(async (name, email, password) => {
    await api.post('/auth/signup', { name, email, password })
    // Auto-login after signup
    return login(email, password)
  }, [login])

  const logout = useCallback(() => {
    localStorage.removeItem('cp_token')
    setUser(null)
  }, [])

  const value = { user, loading, login, signup, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
