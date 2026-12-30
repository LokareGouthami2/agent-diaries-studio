import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Trash2 } from 'lucide-react';
import { PROVIDER_CAPABILITIES } from '../../data/demoData';
import { useStudioStore } from '../../stores/useStudioStore';

export function SettingsPage() {
  const { user, updateProfile, logoutDemo } = useStudioStore();
  const navigate = useNavigate();
  const [name, setName] = useState(user.displayName);
  const [niche, setNiche] = useState(user.niche);
  const [saved, setSaved] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const save = () => {
    updateProfile({ displayName: name.trim() || user.displayName, niche });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings &amp; Local Providers</h1>
          <p className="page-subtitle">Manage your free creator account, privacy controls, and local-first provider availability.</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="card col" style={{ gap: 12 }}>
          <h2 style={{ fontSize: 18 }}>Account Profile</h2>
          <label className="field">
            <span className="field-label">Display name</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="field">
            <span className="field-label">Email address</span>
            <input className="input" value={user.email} disabled />
          </label>
          <label className="field">
            <span className="field-label">Creator niche</span>
            <input className="input" value={niche} onChange={(e) => setNiche(e.target.value)} />
          </label>
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={save}>Save Changes</button>
            {saved && <span className="text-xs" style={{ color: 'var(--success)' }}>Saved</span>}
          </div>
        </div>

        <div className="card col" style={{ gap: 12 }}>
          <div className="row"><ShieldCheck size={16} color="var(--accent-soft)" /> <h2 style={{ fontSize: 18 }}>Privacy &amp; Account</h2></div>
          <p className="text-sm text-muted">
            Your projects, characters, uploads, and scripts are private by default and are never used to train shared models.
          </p>
          <div className="row" style={{ flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary" disabled title="JSON export wired in Stage 2">
              Export Account Data
            </button>
            <button type="button" className="btn btn-danger" onClick={() => setShowDelete(true)}>
              <Trash2 size={14} /> Delete Account
            </button>
          </div>
        </div>
      </div>

      <section className="card col" style={{ gap: 12 }}>
        <div className="row-between">
          <div>
            <h2 style={{ fontSize: 18 }}>Provider Capability Registry</h2>
            <p className="text-xs text-muted mt-1">Paid providers are disabled by policy. No API keys or payment cards are required.</p>
          </div>
          <span className="badge badge-violet">MOCK_MODE=true</span>
        </div>

        <div className="col" style={{ gap: 8 }}>
          {PROVIDER_CAPABILITIES.map((cap) => (
            <div key={cap.id} className="card row-between" style={{ padding: 12, background: 'var(--bg-input)' }}>
              <div>
                <div className="row" style={{ gap: 8 }}>
                  <strong className="text-sm">{cap.name}</strong>
                  <span className="badge badge-neutral mono">{cap.tier}</span>
                  {cap.license && <span className="text-xs text-muted">{cap.license}</span>}
                </div>
                <p className="text-xs text-muted mt-1">{cap.description}</p>
                {cap.hardwareNotes && <div className="text-xs text-secondary mono mt-1">{cap.hardwareNotes}</div>}
              </div>
              <span
                className={`badge ${
                  cap.availability === 'ready'
                    ? 'badge-success'
                    : cap.availability === 'disabled_by_policy'
                      ? 'badge-error'
                      : 'badge-warning'
                }`}
              >
                {cap.availability.replaceAll('_', ' ')}
              </span>
            </div>
          ))}
        </div>
      </section>

      {showDelete && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Confirm account deletion">
          <div className="modal">
            <h2 style={{ fontSize: 18 }}>Delete your account?</h2>
            <p className="text-sm text-muted">
              In production (Stage 2+), deleting your account permanently removes all projects, characters, scripts, assets, and queued jobs.
            </p>
            <div className="row-between">
              <button type="button" className="btn btn-secondary" onClick={() => setShowDelete(false)}>Cancel</button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  logoutDemo();
                  navigate('/welcome');
                }}
              >
                Confirm Delete (Demo)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
