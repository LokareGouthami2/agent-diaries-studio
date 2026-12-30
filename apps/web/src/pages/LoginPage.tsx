import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clapperboard, Lock, UserPlus } from 'lucide-react';
import { useStudioStore } from '@/stores/studioStore';
import { checkBackendHealth, loginAccount, registerAccount } from '@/services/api';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, updateSettings } = useStudioStore();
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);

  useEffect(() => {
    void checkBackendHealth().then((h) => setBackendOnline(Boolean(h)));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (backendOnline) {
        const res =
          mode === 'register'
            ? await registerAccount({ name: name.trim(), email: email.trim(), password })
            : await loginAccount({ email: email.trim(), password });
        updateSettings({ ownerName: res.user.name });
      }
      login();
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-canvas)',
        display: 'grid',
        placeItems: 'center',
        padding: 20,
      }}
    >
      <form onSubmit={handleSubmit} className="panel stack-md" style={{ width: '100%', maxWidth: 420, padding: 28 }}>
        <div className="row" style={{ gap: 12 }}>
          <div className="brand-mark">
            <Clapperboard size={18} />
          </div>
          <div>
            <div className="brand-title">Agent Diaries</div>
            <div className="brand-subtitle">Studio Access</div>
          </div>
        </div>

        <div className="segmented" role="group" aria-label="Authentication mode" style={{ alignSelf: 'stretch' }}>
          <button
            type="button"
            className={mode === 'register' ? 'active' : ''}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => { setMode('register'); setError(''); }}
          >
            <UserPlus size={13} />
            Create Account
          </button>
          <button
            type="button"
            className={mode === 'login' ? 'active' : ''}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => { setMode('login'); setError(''); }}
          >
            <Lock size={13} />
            Sign In
          </button>
        </div>

        <p className="text-xs text-secondary" style={{ margin: 0 }}>
          {backendOnline === true
            ? 'Connected to local free backend (SQLite + scrypt password hashing + HTTP-only cookies).'
            : 'Demo preview mode: start the local backend (npm run dev:server) to create a persistent free account with your Gmail.'}
        </p>

        {error && (
          <div
            className="text-xs text-error"
            style={{
              background: 'var(--status-error-bg)',
              border: '1px solid rgba(255,180,171,0.35)',
              borderRadius: 'var(--radius-md)',
              padding: '8px 12px',
            }}
          >
            {error}
          </div>
        )}

        {mode === 'register' && (
          <label className="field">
            <span className="field-label">Your name</span>
            <input
              type="text"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Gouthami"
              required
            />
          </label>
        )}

        <label className="field">
          <span className="field-label">Gmail / Email</span>
          <input
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@gmail.com"
            required
          />
        </label>

        <label className="field">
          <span className="field-label">Password</span>
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'}
            minLength={mode === 'register' ? 8 : 1}
            required={backendOnline === true}
          />
        </label>

        <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: 4 }}>
          {mode === 'register' ? <UserPlus size={14} /> : <Lock size={14} />}
          {submitting ? 'Please wait...' : mode === 'register' ? 'Create Free Account' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
