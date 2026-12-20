import { useState, type FormEvent } from 'react';
import { ArrowRight, Aperture } from 'lucide-react';
import { credentialsSchema, type AuthClient } from '../lib/auth';

export function AuthPanel({ auth, demo, onBack }: {
  auth: AuthClient; demo: boolean; onBack: () => void;
}) {
  const [register, setRegister] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values = credentialsSchema.safeParse({
      email: String(data.get('email')).trim(), password: data.get('password'),
    });
    if (!values.success) {
      setError(values.error.issues[0]?.message ?? 'Check the form.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await auth.submit(values.data, register);
    } catch {
      setError(register ? 'Could not create your account. Check your details and try again.'
        : 'Sign-in failed. Check your credentials and try again.');
    } finally {
      setBusy(false);
    }
  }

  return <main id="main-content" className="auth-layout">
    <section className="auth-card" aria-labelledby="auth-title">
      <div className="brand-icon"><Aperture aria-hidden="true" /></div>
      <h1 id="auth-title">{register ? 'Create an account' : 'Welcome back'}</h1>
      {demo ? <p>Demo mode. Use sample credentials. Form values stay in this tab.</p>
        : <p>{register ? 'Join the archive to publish media.' : 'Sign in to contribute to the archive.'}</p>}
      <form onSubmit={submit} noValidate>
        <label htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" autoComplete="email" maxLength={254} required />
        <label htmlFor="password">Password</label>
        <input key={String(register)} id="password" name="password" type="password" maxLength={128}
          autoComplete={register ? 'new-password' : 'current-password'} required />
        <p className="field-hint">At least 8 characters</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary wide" disabled={busy}>
          {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </form>
      <div className="auth-links">
        <button className="text-button" disabled={busy}
          onClick={() => { setRegister(!register); setError(''); }}>
          {register ? 'Use an existing account' : 'Create an account'}
        </button>
        <button className="text-button" onClick={onBack}>Back to feed</button>
      </div>
    </section>
    <div className="auth-art" aria-hidden="true"><div>Witness<span>Community archive</span></div></div>
  </main>;
}
