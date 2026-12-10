import { useAuth } from './auth/AuthContext.js'
import ChatRoom from './components/ChatRoom'
import LoginPanel from './components/LoginPanel'

export default function App() {
  const { user, loading, firebaseConfigured } = useAuth()
  if (!firebaseConfigured) return <LoginPanel />
  if (loading) return <main className="login-screen"><p role="status">Checking your sign-in…</p></main>
  return user ? <ChatRoom /> : <LoginPanel />
}
