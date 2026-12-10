import { useAuth } from '../auth/AuthContext.js'

export default function LoginPanel() {
  const { signIn, authError, firebaseConfigured } = useAuth()
  return (
    <main className="login-screen">
      <section className="login-card">
        <span className="login-mark">S3T / LAB 5</span>
        <p className="eyebrow">COMMUNITY ROOM</p>
        <h1>Stay in the<br /><em>conversation.</em></h1>
        <p className="login-copy">Sign in to join the live evidence review and share notes with the room.</p>
        {!firebaseConfigured && <p className="inline-error" role="alert">Firebase is not configured. Add the VITE_FIREBASE_* values to `.env.local`.</p>}
        {authError && <p className="inline-error" role="alert">{authError}</p>}
        <button className="google-button" type="button" onClick={() => signIn().catch(() => {})} disabled={!firebaseConfigured}>
          <span aria-hidden="true">G</span> Continue with Google
        </button>
        <small>Identity is verified by Firebase on the server.</small>
      </section>
    </main>
  )
}
