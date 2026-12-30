import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clapperboard, Film, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { useStudioStore } from '../../stores/useStudioStore';

export function WelcomePage() {
  return (
    <div className="auth-page" style={{ alignItems: 'flex-start', paddingTop: 48, paddingBottom: 48 }}>
      <div style={{ width: '100%', maxWidth: 1040, display: 'flex', flexDirection: 'column', gap: 36 }}>
        <header className="row-between">
          <div className="row">
            <div className="studio-brand-mark">
              <Clapperboard size={18} />
            </div>
            <div>
              <div className="studio-brand-title">Agent Diaries Studio</div>
              <div className="studio-brand-sub">Free-First Creative Workspace</div>
            </div>
          </div>
          <div className="row">
            <Link to="/login" className="btn btn-secondary">Log In</Link>
            <Link to="/signup" className="btn btn-primary">Create Free Account</Link>
          </div>
        </header>

        <section className="card" style={{ padding: 36, background: 'var(--bg-card)' }}>
          <span className="badge badge-violet">Free for every creator · No subscriptions · No card required</span>
          <h1 className="page-title mt-3" style={{ fontSize: 40, lineHeight: 1.12, maxWidth: 720 }}>
            Your idea. Your characters. Your universe. Your film.
          </h1>
          <p className="text-secondary mt-3" style={{ maxWidth: 640, fontSize: 15 }}>
            A calm, dark-first creative production studio and content toolkit built around local-first,
            open-source tools. Plan stories, manage recurring characters, assemble scenes, edit timelines,
            and export MP4s with no paywalls or per-video fees.
          </p>
          <div className="row mt-3" style={{ flexWrap: 'wrap', paddingTop: 8 }}>
            <Link to="/signup" className="btn btn-primary btn-lg">
              Get Started Free <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn btn-secondary btn-lg">
              Log In to Studio
            </Link>
          </div>
          <p className="text-xs text-muted mt-3">
            Note: In Stage 1 UI Preview, authentication uses local demo state. No external APIs or paid
            providers are connected.
          </p>
        </section>

        <section className="grid-3">
          <div className="card">
            <Sparkles size={18} color="var(--accent-soft)" />
            <h3 className="mt-2" style={{ fontSize: 16 }}>Creator Toolkit &amp; Story Builder</h3>
            <p className="text-sm text-muted mt-1">
              Strategy planner, idea research, hook &amp; script studio, repurpose workflow, brand kit,
              publishing calendar, and performance journal.
            </p>
          </div>
          <div className="card">
            <Users size={18} color="var(--accent-soft)" />
            <h3 className="mt-2" style={{ fontSize: 16 }}>Character Bible &amp; Continuity</h3>
            <p className="text-sm text-muted mt-1">
              Keep recurring character traits, wardrobes, props, and reference sheets reusable across
              multiple projects with honest continuity notes.
            </p>
          </div>
          <div className="card">
            <Film size={18} color="var(--accent-soft)" />
            <h3 className="mt-2" style={{ fontSize: 16 }}>Local-First Editor &amp; Export</h3>
            <p className="text-sm text-muted mt-1">
              Import clips generated anywhere or use clearly labeled mock samples. Trim, arrange,
              add audio/subtitles, and export via FFmpeg.
            </p>
          </div>
        </section>

        <footer className="row-between text-xs text-muted" style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 18 }}>
          <div className="row"><ShieldCheck size={14} /> Private by default · Multi-user isolated architecture</div>
          <div>Open-source &amp; local-first · Paid APIs disabled by policy</div>
        </footer>
      </div>
    </div>
  );
}

export function LoginPage() {
  const [email, setEmail] = useState('elena@example.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const loginDemo = useStudioStore((s) => s.loginDemo);
  const navigate = useNavigate();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Enter both your email address and password to continue.');
      return;
    }
    setError('');
    loginDemo(email.trim());
    navigate('/');
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={onSubmit}>
        <div className="row">
          <div className="studio-brand-mark"><Clapperboard size={18} /></div>
          <div>
            <div className="studio-brand-title">Log in to Agent Diaries</div>
            <div className="text-xs text-muted">Free creator account · Demo preview</div>
          </div>
        </div>

        {error && <div className="badge badge-error" style={{ borderRadius: 8, padding: '8px 10px' }}>{error}</div>}

        <label className="field">
          <span className="field-label">Email address</span>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </label>

        <label className="field">
          <div className="row-between">
            <span className="field-label">Password</span>
            <Link to="/forgot-password" className="text-xs" style={{ color: 'var(--accent-soft)' }}>Forgot password?</Link>
          </div>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" />
        </label>

        <button type="submit" className="btn btn-primary w-full">Log In</button>

        <div className="text-sm text-muted" style={{ textAlign: 'center' }}>
          New here? <Link to="/signup" style={{ color: 'var(--accent-soft)', fontWeight: 600 }}>Create a free account</Link>
        </div>
      </form>
    </div>
  );
}

export function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');
  const loginDemo = useStudioStore((s) => s.loginDemo);
  const navigate = useNavigate();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 8) {
      setError('Enter your name, a valid email, and a password of at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (!accepted) {
      setError('Please accept the Terms and Privacy Policy to continue.');
      return;
    }
    setError('');
    loginDemo(email.trim(), name.trim());
    navigate('/onboarding');
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={onSubmit}>
        <div className="row">
          <div className="studio-brand-mark"><Clapperboard size={18} /></div>
          <div>
            <div className="studio-brand-title">Create your free account</div>
            <div className="text-xs text-muted">No payment method, phone number, or card required</div>
          </div>
        </div>

        {error && <div className="badge badge-error" style={{ borderRadius: 8, padding: '8px 10px' }}>{error}</div>}

        <label className="field">
          <span className="field-label">Display name</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Rivera" />
        </label>
        <label className="field">
          <span className="field-label">Email address</span>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </label>
        <label className="field">
          <span className="field-label">Password (8+ characters)</span>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a strong password" />
        </label>
        <label className="field">
          <span className="field-label">Confirm password</span>
          <input className="input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat password" />
        </label>

        <label className="row text-xs text-secondary" style={{ alignItems: 'flex-start', cursor: 'pointer' }}>
          <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} style={{ marginTop: 2 }} />
          <span>I accept the Terms and Privacy Policy. My projects remain private by default.</span>
        </label>

        <button type="submit" className="btn btn-primary w-full">Create Free Account</button>

        <div className="text-sm text-muted" style={{ textAlign: 'center' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--accent-soft)', fontWeight: 600 }}>Log in</Link>
        </div>
      </form>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="studio-brand-title" style={{ fontSize: 20 }}>Reset your password</div>
        {sent ? (
          <div className="col">
            <div className="row" style={{ color: 'var(--success)' }}>
              <CheckCircle2 size={18} />
              <span className="text-sm">If an account exists for that email, a reset link has been prepared.</span>
            </div>
            <p className="text-xs text-muted">
              Self-hosted deployments without SMTP write reset links to the server console. No paid email SaaS is required.
            </p>
            <Link to="/reset-password" className="btn btn-secondary w-full mt-2">Preview Reset Screen</Link>
          </div>
        ) : (
          <form className="col" onSubmit={onSubmit} style={{ gap: 14 }}>
            <p className="text-sm text-muted">Enter your account email to receive password recovery instructions.</p>
            <label className="field">
              <span className="field-label">Email address</span>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
            </label>
            <button type="submit" className="btn btn-primary w-full">Send Recovery Link</button>
          </form>
        )}
        <Link to="/login" className="text-sm text-muted" style={{ textAlign: 'center' }}>Back to Log In</Link>
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const [pw, setPw] = useState('');
  const [done, setDone] = useState(false);

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="studio-brand-title" style={{ fontSize: 20 }}>Choose a new password</div>
        {done ? (
          <div className="col">
            <div className="row" style={{ color: 'var(--success)' }}><CheckCircle2 size={18} /> Password updated (demo preview).</div>
            <Link to="/login" className="btn btn-primary w-full">Return to Log In</Link>
          </div>
        ) : (
          <form
            className="col"
            style={{ gap: 14 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (pw.length >= 8) setDone(true);
            }}
          >
            <label className="field">
              <span className="field-label">New password (8+ characters)</span>
              <input className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} required minLength={8} />
            </label>
            <button type="submit" className="btn btn-primary w-full">Update Password</button>
          </form>
        )}
      </div>
    </div>
  );
}
