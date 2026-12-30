import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  MessageSquare,
  Play,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { useStudioStore } from '../../stores/useStudioStore';

export function StudioPage() {
  const { scenes, characters, styles, projects, activeProjectId, updateScene, reorderScenes } = useStudioStore();
  const project = projects.find((p) => p.id === activeProjectId) ?? projects[0];
  const [selectedId, setSelectedId] = useState(scenes[0]?.id ?? '');
  const [selectedStyle, setSelectedStyle] = useState(styles[0]?.id ?? '');
  const [providerMode, setProviderMode] = useState<'mock' | 'import' | 'local-gpu'>('mock');
  const [showAssistant, setShowAssistant] = useState(true);
  const [statusNote, setStatusNote] = useState('');

  const activeScene = scenes.find((s) => s.id === selectedId) ?? scenes[0];
  const activeIdx = scenes.findIndex((s) => s.id === activeScene?.id);

  const runMockGeneration = () => {
    if (!activeScene) return;
    if (providerMode === 'local-gpu') {
      setStatusNote(
        'Local GPU video models (Wan 2.1 / CogVideoX / LTX) are not installed on this machine. Switch to Mock Sample or Import Clip.',
      );
      return;
    }
    updateScene(activeScene.id, { status: 'processing' });
    setStatusNote(
      providerMode === 'mock'
        ? 'Queued via MockVideoProvider (deterministic local sample — zero external calls).'
        : 'Ready to attach your imported clip.',
    );
    window.setTimeout(() => {
      updateScene(activeScene.id, {
        status: 'completed',
        mediaOrigin: providerMode === 'mock' ? 'MOCK_SAMPLE' : 'IMPORTED',
        versionCount: activeScene.versionCount + 1,
      });
      setStatusNote(
        providerMode === 'mock'
          ? 'Completed Mock Sample clip (explicitly labeled MOCK_SAMPLE — not AI-generated video).'
          : 'Imported clip attached to scene version history.',
      );
    }, 600);
  };

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <span className="eyebrow">{project?.title ?? 'Project'} · Scene Director &amp; Studio</span>
          <h1 className="page-title mt-1">Video Generation Studio</h1>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => setShowAssistant((v) => !v)}>
          <MessageSquare size={15} /> {showAssistant ? 'Hide' : 'Show'} Creative Assistant
        </button>
      </div>

      {statusNote && (
        <div className="card" style={{ borderColor: 'var(--border-accent)', background: 'var(--accent-container)', padding: 12 }}>
          <span className="text-sm">{statusNote}</span>
        </div>
      )}

      <div className={showAssistant ? 'split-pane-right' : 'col'}>
        <div className="col" style={{ gap: 16 }}>
          {/* Scene Selector List */}
          <div className="card col" style={{ gap: 8 }}>
            <div className="row-between">
              <strong className="text-sm">Scenes ({scenes.length})</strong>
              <span className="text-xs text-muted">Reorder &amp; inspect continuity</span>
            </div>
            <div className="col" style={{ gap: 6 }}>
              {scenes.map((sc, idx) => (
                <div
                  key={sc.id}
                  className={`card card-interactive row-between ${sc.id === activeScene?.id ? 'card-selected' : ''}`}
                  style={{ padding: '10px 12px', cursor: 'pointer', background: 'var(--bg-input)' }}
                  onClick={() => setSelectedId(sc.id)}
                >
                  <div className="row" style={{ minWidth: 0 }}>
                    <span className="badge badge-violet mono">S{String(sc.number).padStart(2, '0')}</span>
                    <div style={{ minWidth: 0 }}>
                      <div className="text-sm truncate" style={{ fontWeight: 600 }}>{sc.title}</div>
                      <div className="text-xs text-muted mono">
                        {sc.durationSec}s · v{sc.versionCount} {sc.mediaOrigin ? `· ${sc.mediaOrigin}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="row" style={{ gap: 4 }}>
                    {sc.continuityWarnings.length > 0 && <AlertTriangle size={14} color="var(--warning)" />}
                    <span
                      className={`badge ${
                        sc.status === 'completed'
                          ? 'badge-success'
                          : sc.status === 'failed'
                            ? 'badge-error'
                            : sc.status === 'processing'
                              ? 'badge-violet'
                              : 'badge-neutral'
                      }`}
                    >
                      {sc.status}
                    </span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={idx === 0}
                      aria-label="Move scene up"
                      onClick={(e) => {
                        e.stopPropagation();
                        reorderScenes(idx, idx - 1);
                      }}
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={idx === scenes.length - 1}
                      aria-label="Move scene down"
                      onClick={(e) => {
                        e.stopPropagation();
                        reorderScenes(idx, idx + 1);
                      }}
                    >
                      <ArrowDown size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Scene Controls */}
          {activeScene && (
            <div className="card col" style={{ gap: 14 }}>
              <div className="row-between">
                <div>
                  <span className="eyebrow">Editing Scene {String(activeScene.number).padStart(2, '0')}</span>
                  <h2 style={{ fontSize: 20 }}>{activeScene.title}</h2>
                </div>
                <div className="row">
                  <span className="badge badge-neutral mono">{activeScene.aspectRatio}</span>
                  <span className="badge badge-neutral mono">{activeScene.durationSec}s</span>
                </div>
              </div>

              {activeScene.continuityWarnings.length > 0 && (
                <div className="card" style={{ background: 'var(--warning-bg)', borderColor: 'rgba(251,191,36,0.35)', padding: 12 }}>
                  <div className="row text-sm" style={{ color: 'var(--warning)', fontWeight: 600 }}>
                    <AlertTriangle size={15} /> Continuity Assistant Notes
                  </div>
                  <ul style={{ margin: '6px 0 0 18px', padding: 0 }} className="text-xs text-secondary">
                    {activeScene.continuityWarnings.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              <label className="field">
                <span className="field-label">Visual Prompt</span>
                <textarea
                  className="textarea"
                  value={activeScene.prompt}
                  onChange={(e) => updateScene(activeScene.id, { prompt: e.target.value })}
                />
              </label>

              <div className="grid-3">
                <label className="field">
                  <span className="field-label">Workflow Provider</span>
                  <select className="select" value={providerMode} onChange={(e) => setProviderMode(e.target.value as typeof providerMode)}>
                    <option value="mock">Mock Sample (Free · Test)</option>
                    <option value="import">Import External Clip (Free)</option>
                    <option value="local-gpu">Local GPU Model (8–24 GB VRAM)</option>
                  </select>
                </label>
                <label className="field">
                  <span className="field-label">Visual Style</span>
                  <select className="select" value={selectedStyle} onChange={(e) => setSelectedStyle(e.target.value)}>
                    {styles.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span className="field-label">Duration</span>
                  <select
                    className="select"
                    value={activeScene.durationSec}
                    onChange={(e) => updateScene(activeScene.id, { durationSec: Number(e.target.value) })}
                  >
                    <option value={5}>5s</option>
                    <option value={8}>8s</option>
                    <option value={10}>10s</option>
                    <option value={12}>12s</option>
                    <option value={14}>14s</option>
                  </select>
                </label>
              </div>

              <div className="row" style={{ flexWrap: 'wrap' }}>
                <span className="text-xs text-muted">Linked Cast:</span>
                {characters
                  .filter((c) => activeScene.characterIds.includes(c.id))
                  .map((c) => (
                    <span key={c.id} className="badge badge-violet">{c.name} ({c.code})</span>
                  ))}
              </div>

              <div className="row-between" style={{ paddingTop: 6 }}>
                <span className="text-xs text-muted">
                  Paid cloud video APIs are disabled by policy. Honest status badges only (no fabricated progress %).
                </span>
                <div className="row">
                  <button type="button" className="btn btn-secondary" onClick={() => setProviderMode('import')}>
                    <Upload size={14} /> Import Clip
                  </button>
                  <button type="button" className="btn btn-primary" onClick={runMockGeneration} disabled={activeScene.status === 'processing'}>
                    {activeScene.status === 'processing' ? (
                      <>
                        <RefreshCw size={14} /> Processing...
                      </>
                    ) : (
                      <>
                        <Play size={14} /> Run {providerMode === 'mock' ? 'Mock Sample' : providerMode === 'import' ? 'Attach Clip' : 'Local Check'}
                      </>
                    )}
                  </button>
                </div>
              </div>
              {activeIdx >= 0 && activeScene.thumbnail && (
                <div className="card row" style={{ background: 'var(--bg-input)', padding: 10 }}>
                  <img src={activeScene.thumbnail} alt="" style={{ width: 96, height: 56, objectFit: 'cover', borderRadius: 6 }} />
                  <div className="text-xs text-muted">
                    <div className="row" style={{ color: 'var(--success)', fontWeight: 600 }}>
                      <CheckCircle2 size={13} /> Preview frame ({activeScene.mediaOrigin ?? 'Draft Reference'})
                    </div>
                    <div className="mt-1">Versions preserved: {activeScene.versionCount} · Never silently overwritten.</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {showAssistant && (
          <aside className="card col" style={{ gap: 12 }}>
            <div className="row-between">
              <strong className="text-sm">Creative Assistant</strong>
              <span className="badge badge-neutral">Suggestions Only</span>
            </div>
            <p className="text-xs text-muted">
              Contextual tips based on the current scene, Character Bible, and Visual Style. Never initiates actions automatically.
            </p>
            <div className="card" style={{ padding: 12, background: 'var(--bg-input)' }}>
              <div className="eyebrow">Lighting Transition Tip</div>
              <p className="text-xs text-secondary mt-1">
                Scene 3 shifts from cool violet fog to warm lantern light. Consider adding “soft violet mist rim light behind the doorway” to soften the cut.
              </p>
            </div>
            <div className="card" style={{ padding: 12, background: 'var(--bg-input)' }}>
              <div className="eyebrow">Free-First Tip</div>
              <p className="text-xs text-secondary mt-1">
                Export this scene’s structured prompt pack (including character traits) if you generate clips externally, then import the MP4 directly into the Editor.
              </p>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
