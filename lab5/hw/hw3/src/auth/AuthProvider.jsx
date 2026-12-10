import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, firebaseConfigured, googleProvider } from '../lib/firebase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(firebaseConfigured)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    if (!auth) return undefined
    return onAuthStateChanged(auth, (nextUser) => { setUser(nextUser); setLoading(false) }, (error) => {
      setAuthError(error.message)
      setLoading(false)
    })
  }, [])

  async function signIn() {
    if (!auth) throw new Error('Firebase web config is missing. Configure the VITE_FIREBASE_* variables.')
    setAuthError('')
    try { await signInWithPopup(auth, googleProvider) } catch (error) { setAuthError(error.message); throw error }
  }

  async function logOut() {
    if (auth) await signOut(auth)
  }

  return <AuthContext.Provider value={{ user, loading, authError, signIn, logOut, firebaseConfigured }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
