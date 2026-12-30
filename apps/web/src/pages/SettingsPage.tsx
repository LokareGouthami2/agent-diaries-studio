import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { AspectRatio, VideoResolution } from '@agent-diaries/shared';
import { useStudioStore } from '@/stores/studioStore';

export function SettingsPage() {
  const { settings, updateSettings } = useStudioStore();
  const [ownerName, setOwnerName] = useState(settings.ownerName);
  const [dailyBudget, setDailyBudget] = useState(String(settings.dailyBudgetUsd));
  const [threshold, setThreshold] = useState(String(settings.warningThresholdPct));
  const [defaultRatio, setDefaultRatio] = useState<AspectRatio>(settings.defaultAspectRatio);
  const [defaultRes, setDefaultRes] = useState<VideoResolution>(settings.defaultResolution);
  const [mockMode, setMockMode] = useState(settings.mockMode);
  const [savedMsg, setSavedMsg] = useState('');

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    updateSettings({
      ownerName: ownerName.trim() || settings.ownerName,
      dailyBudgetUsd: Math.max(1, Number(dailyBudget) || 25),
      warningThresholdPct: Math.min(100, Math.max(10, Number(threshold) || 80)),
      defaultAspectRatio: defaultRatio,
      defaultResolution: defaultRes,
      mockMode,
    });
    setSavedMsg('Settings updated for current session.');
  }

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="page-title">Studio Settings</h1>
          <p className="page-subtitle">
            Spending protection, provider mode, defaults, and storage telemetry.
          </p>
        </div>
      </div>

      {savedMsg && (
        <div className="panel" style={{ padding: '10px 14px', borderColor: 'var(--status-success)' }}>
          <span className="text-sm text-success">{savedMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="grid-2" style={{ alignItems: 'start' }}>
        <section className="panel stack-md">
          <div className="row" style={{ gap: 8 }}>
            <ShieldCheck size={16} className="text-accent" />
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Spending Protection</h2>
          </div>

          <label className="field">
            <span className="field-label">Daily spending limit (USD)</span>
            <input
              type="number"
              min="1"
              step="0.5"
              className="input font-mono"
              value={dailyBudget}
              onChange={(e) => setDailyBudget(e.target.value)}
            />
          </label>

          <label className="field">
            <span className="field-label">Warning threshold (%)</span>
            <input
              type="number"
              min="10"
              max="100"
              className="input font-mono"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
            />
          </label>

          <label className="row" style={{ gap: 10, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={mockMode}
              onChange={(e) => setMockMode(e.target.checked)}
              style={{ accentColor: 'var(--accent-primary)' }}
            />
            <div>
              <div className="font-display" style={{ fontSize: 13, fontWeight: 600 }}>
                MOCK_MODE enabled
              </div>
              <div className="text-xs text-muted">
                Simulate video jobs locally with zero external API charges.
              </div>
            </div>
          </label>
        </section>

        <section className="panel stack-md">
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>Workspace Defaults</h2>

          <label className="field">
            <span className="field-label">Studio owner name</span>
            <input className="input" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} />
          </label>

          <div className="grid-2">
            <label className="field">
              <span className="field-label">Default aspect ratio</span>
              <select className="select" value={defaultRatio} onChange={(e) => setDefaultRatio(e.target.value as AspectRatio)}>
                <option value="16:9">16:9 Horizontal</option>
                <option value="9:16">9:16 Vertical</option>
              </select>
            </label>
            <label className="field">
              <span className="field-label">Default resolution</span>
              <select className="select" value={defaultRes} onChange={(e) => setDefaultRes(e.target.value as VideoResolution)}>
                <option value="360p">360p Draft</option>
                <option value="720p">720p Standard</option>
                <option value="1080p">1080p Full HD</option>
                <option value="4K">4K UHD</option>
              </select>
            </label>
          </div>

          <div className="act-card stack-sm">
            <div className="row-between text-xs font-mono">
              <span className="text-muted">Managed storage</span>
              <span>
                {settings.storageUsedGb} GB / {settings.storageLimitGb} GB
              </span>
            </div>
            <div className="progress-track" style={{ margin: '2px 0' }}>
              <div
                className="progress-fill"
                style={{ width: `${(settings.storageUsedGb / settings.storageLimitGb) * 100}%` }}
              />
            </div>
            <div className="text-xs text-muted">
              API credentials remain backend-only inside `.env` (never stored in browser code).
            </div>
          </div>

          <button type="submit" className="btn btn-primary">
            Save Settings
          </button>
        </section>
      </form>
    </div>
  );
}
