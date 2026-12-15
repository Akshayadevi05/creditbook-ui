
import { createContext, useContext, useState } from 'react'
import { login as loginApi } from '../api/endpoints'

const AuthContext = createContext(null)

function readSavedUser() {
  try {
    return JSON.parse(localStorage.getItem('cb_user'))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  // Start with the saved user, so a page refresh keeps you logged in
  const [user, setUser] = useState(readSavedUser)

  async function login(email, password) {
    const result = await loginApi(email, password)
    const { token, ...profile } = result

    localStorage.setItem('cb_token', token)
    localStorage.setItem('cb_user', JSON.stringify(profile))

    setUser(profile)
    return profile
  }

  function logout() {
    localStorage.removeItem('cb_token')
    localStorage.removeItem('cb_user')
    setUser(null)
  }

  const value = {
    user,
    isOwner: user?.role === 'OWNER',
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
