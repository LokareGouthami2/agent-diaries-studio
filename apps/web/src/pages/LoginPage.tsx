import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clapperboard, Lock } from 'lucide-react';
import { useStudioStore } from '@/stores/studioStore';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useStudioStore();
  const [email, setEmail] = useState('elena@agentdiaries.studio');
  const [password, setPassword] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    login();
    navigate('/');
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
      <form onSubmit={handleSubmit} className="panel stack-md" style={{ width: '100%', maxWidth: 400, padding: 28 }}>
        <div className="row" style={{ gap: 12 }}>
          <div className="brand-mark">
            <Clapperboard size={18} />
          </div>
          <div>
            <div className="brand-title">Agent Diaries</div>
            <div className="brand-subtitle">Studio Access</div>
          </div>
        </div>

        <p className="text-xs text-secondary" style={{ margin: 0 }}>
          Single-owner workspace preview. Stage 2 connects Argon2id hashing, HTTP-only session cookies, CSRF tokens, and
          login rate limiting.
        </p>

        <label className="field">
          <span className="field-label">Owner email</span>
          <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>

        <label className="field">
          <span className="field-label">Password</span>
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password (preview accepts any)"
          />
        </label>

        <button type="submit" className="btn btn-primary" style={{ marginTop: 4 }}>
          <Lock size={14} />
          Enter Studio
        </button>
      </form>
    </div>
  );
}
