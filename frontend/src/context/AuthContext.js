// Contexto de autenticación: guarda el usuario logueado y el JWT (persistido
// con expo-secure-store, el "keychain" del dispositivo). Al arrancar la app
// intenta restaurar la sesión si ya había un token guardado.
import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { authApi, tokenStorage } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [booting, setBooting] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const token = await tokenStorage.get()
      if (!token) return setBooting(false)
      try {
        const { user: me } = await authApi.me()
        if (!cancelled) setUser(me)
      } catch {
        await tokenStorage.clear()
      } finally {
        if (!cancelled) setBooting(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const { token, user: loggedUser } = await authApi.login(email, password)
    await tokenStorage.set(token)
    setUser(loggedUser)
  }, [])

  const register = useCallback(async (name, email, password) => {
    const { token, user: newUser } = await authApi.register(name, email, password)
    await tokenStorage.set(token)
    setUser(newUser)
  }, [])

  const logout = useCallback(async () => {
    await tokenStorage.clear()
    setUser(null)
  }, [])

  // Actualiza el usuario en memoria sin pegarle de nuevo al backend — se usa
  // luego de acciones que ya devuelven el usuario actualizado (ej. subir
  // avatar), para no tener que hacer un GET /me extra.
  const updateUser = useCallback((patch) => {
    setUser((u) => (u ? { ...u, ...patch } : u))
  }, [])

  const value = useMemo(
    () => ({ user, booting, isAuthenticated: !!user, login, register, logout, updateUser }),
    [user, booting, login, register, logout, updateUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
