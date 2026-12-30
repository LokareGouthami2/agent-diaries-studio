import { useState } from 'react';
import { AlertTriangle, Bot, Copy, Film, Play, Plus, RefreshCw, Sparkles, Wand2 } from 'lucide-react';
import {
  estimateVideoCostUsd,
  GEMINI_OMNI_CAPABILITIES,
  type AspectRatio,
  type VideoResolution,
} from '@agent-diaries/shared';
import { useStudioStore } from '@/stores/studioStore';
import { StatusBadge } from '@/components/StatusBadge';
import { ConfirmModal } from '@/components/ConfirmModal';

export function StudioPage() {
  const {
    activeProjectId,
    projects,
    scenes,
    characters,
    styles,
    settings,
    duplicateScene,
    addScene,
    recordMockGeneration,
  } = useStudioStore();

  const project = projects.find((p) => p.id === activeProjectId) ?? projects[0];
  const projectScenes = scenes.filter((s) => s.projectId === project?.id);
  const [selectedSceneId, setSelectedSceneId] = useState(projectScenes[0]?.id ?? '');
  const activeScene = projectScenes.find((s) => s.id === selectedSceneId) ?? projectScenes[0];

  const [prompt, setPrompt] = useState(activeScene?.visualPrompt ?? '');
  const [resolution, setResolution] = useState<VideoResolution>(activeScene?.resolution ?? '720p');
  const [durationSec, setDurationSec] = useState<number>(activeScene?.durationSec ?? 10);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(activeScene?.aspectRatio ?? '16:9');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [assistantNote, setAssistantNote] = useState(
    'Tip: Draft scenes at 360p or 720p to verify framing and character likeness before upscaling to 1080p or 4K.',
  );

  function selectScene(id: string) {
    setSelectedSceneId(id);
    const sc = scenes.find((s) => s.id === id);
    if (sc) {
      setPrompt(sc.visualPrompt);
      setResolution(sc.resolution);
      setDurationSec(sc.durationSec);
      setAspectRatio(sc.aspectRatio);
    }
  }

  const estimatedCost = estimateVideoCostUsd(durationSec, resolution);
  const activeStyle = styles.find((st) => st.id === project?.styleId) ?? styles[0];
  const activeChars = characters.filter((c) => activeScene?.characterIds.includes(c.id));
  const remaining = Math.max(0, settings.dailyBudgetUsd - settings.dailySpentUsd);

  function handleConfirmGenerate() {
    if (!activeScene) return;
    recordMockGeneration({
      sceneId: activeScene.id,
      prompt: prompt.trim() || activeScene.visualPrompt,
      resolution,
      durationSec,
      aspectRatio,
      estimatedCostUsd: estimatedCost,
    });
    setConfirmOpen(false);
  }

  function handleAddBlankScene() {
    if (!project) return;
    const nextNum = projectScenes.length + 1;
    const newId = `scn-${Date.now()}`;
    addScene({
      id: newId,
      projectId: project.id,
      sceneNumber: nextNum,
      title: `New Scene ${String(nextNum).padStart(2, '0')}`,
      summary: 'Describe what happens in this scene.',
      visualPrompt: '',
      environment: 'To be specified',
      lighting: activeStyle?.lighting ?? 'Naturalistic lighting',
      cameraAngle: 'Medium shot',
      cameraMovement: 'Slow push in',
      characterActions: '',
      dialogue: '',
      narration: '',
      characterIds: [],
      durationSec: 10,
      aspectRatio: project.aspectRatio,
      resolution: '720p',
      status: 'PENDING',
      continuityWarnings: [],
      versions: [],
    });
    setSelectedSceneId(newId);
    setPrompt('');
  }

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <div className="page-eyebrow">
            <span>{project?.title?.toUpperCase() ?? 'STUDIO'}</span>
            <span>·</span>
            <span>{GEMINI_OMNI_CAPABILITIES.modelId}</span>
            <span>·</span>
            <span>{settings.mockMode ? 'MOCK MODE ($0.00 real spend)' : 'LIVE PROVIDER'}</span>
          </div>
          <h1 className="page-title">Scene Director & Video Studio</h1>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-secondary" onClick={handleAddBlankScene}>
            <Plus size={15} />
            Add Scene
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!activeScene}
            onClick={() => setConfirmOpen(true)}
          >
            <Sparkles size={15} />
            Generate · ${estimatedCost.toFixed(2)}
          </button>
        </div>
      </div>

      <div className="split-studio">
        {/* Left: Scene List */}
        <section className="panel stack-sm" aria-label="Project scenes">
          <div className="row-between" style={{ marginBottom: 4 }}>
            <h2 style={{ fontSize: 14, fontWeight: 600 }}>Scenes ({projectScenes.length})</h2>
            <span className="font-mono text-xs text-muted">{project?.aspectRatio}</span>
          </div>

          {projectScenes.length === 0 ? (
            <p className="text-xs text-muted">No scenes yet. Click Add Scene to create your first shot.</p>
          ) : (
            projectScenes.map((sc) => (
              <button
                key={sc.id}
                type="button"
                className={`scene-card ${activeScene?.id === sc.id ? 'selected' : ''}`}
                style={{ width: '100%', textAlign: 'left', marginBottom: 4 }}
                onClick={() => selectScene(sc.id)}
              >
                <div className="row-between" style={{ marginBottom: 4 }}>
                  <span className="font-mono text-xs text-accent">
                    {String(sc.sceneNumber).padStart(2, '0')}
                  </span>
                  <StatusBadge status={sc.status} />
                </div>
                <div className="font-display" style={{ fontWeight: 600, fontSize: 13 }}>
                  {sc.title}
                </div>
                <div className="font-mono text-xs text-muted" style={{ marginTop: 4 }}>
                  {sc.durationSec}s · {sc.resolution} · {sc.versions.length} ver
                </div>
                {sc.continuityWarnings.length > 0 && (
                  <div className="row text-xs text-warning" style={{ marginTop: 6, gap: 5 }}>
                    <AlertTriangle size={12} />
                    <span>Continuity note</span>
                  </div>
                )}
              </button>
            ))
          )}
        </section>

        {/* Center: Generation Workspace */}
        <section className="panel stack-md">
          {activeScene ? (
            <>
              <div className="row-between wrap">
                <div>
                  <h2 style={{ fontSize: 18, fontWeight: 700 }}>
                    Scene {String(activeScene.sceneNumber).padStart(2, '0')}: {activeScene.title}
                  </h2>
                  <div className="text-xs text-muted" style={{ marginTop: 2 }}>
                    Style: {activeStyle?.name} · Honest status mode (no synthetic % progress)
                  </div>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <StatusBadge status={activeScene.status} />
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    title="Duplicate scene"
                    aria-label="Duplicate scene"
                    onClick={() => duplicateScene(activeScene.id)}
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </div>

              {/* Preview Well */}
              <div className="preview-monitor">
                <div className="preview-screen">
                  {activeScene.thumbnailUrl ? (
                    <img src={activeScene.thumbnailUrl} alt={activeScene.title} />
                  ) : (
                    <div className="stack-sm" style={{ alignItems: 'center', color: 'var(--text-muted)' }}>
                      <Film size={28} />
                      <span className="text-xs">No rendered clip yet</span>
                    </div>
                  )}
                  <div
                    style={{
                      position: 'absolute',
                      top: 12,
                      left: 12,
                      display: 'flex',
                      gap: 6,
                    }}
                  >
                    <span className="badge font-mono" style={{ background: 'rgba(16,13,22,0.82)' }}>
                      {aspectRatio} · {resolution} · {durationSec}s
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-icon"
                    style={{ position: 'absolute', width: 46, height: 46, borderRadius: '9999px' }}
                    aria-label="Preview clip"
                  >
                    <Play size={18} />
                  </button>
                </div>
              </div>

              {activeScene.status === 'FAILED' && activeScene.versions[0]?.errorMessage && (
                <div
                  className="panel row-between wrap"
                  style={{
                    background: 'var(--status-error-bg)',
                    borderColor: 'rgba(255,180,171,0.35)',
                    padding: '10px 14px',
                  }}
                >
                  <span className="text-xs text-error">{activeScene.versions[0].errorMessage}</span>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmOpen(true)}>
                    <RefreshCw size={12} />
                    Retry Scene
                  </button>
                </div>
              )}

              <label className="field">
                <span className="field-label">Visual Direction Prompt</span>
                <textarea
                  className="textarea"
                  style={{ minHeight: 96 }}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </label>

              <div className="grid-3">
                <label className="field">
                  <span className="field-label">Aspect Ratio</span>
                  <select
                    className="select"
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                  >
                    {GEMINI_OMNI_CAPABILITIES.aspectRatios.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span className="field-label">Resolution</span>
                  <select
                    className="select"
                    value={resolution}
                    onChange={(e) => setResolution(e.target.value as VideoResolution)}
                  >
                    {GEMINI_OMNI_CAPABILITIES.resolutions.map((res) => (
                      <option key={res} value={res}>
                        {res}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span className="field-label">Duration ({durationSec}s)</span>
                  <input
                    type="range"
                    min={GEMINI_OMNI_CAPABILITIES.minDurationSec}
                    max={GEMINI_OMNI_CAPABILITIES.maxDurationSec}
                    value={durationSec}
                    onChange={(e) => setDurationSec(Number(e.target.value))}
                    style={{ accentColor: 'var(--accent-primary)', marginTop: 8 }}
                  />
                </label>
              </div>

              <div className="row wrap" style={{ gap: 8 }}>
                <span className="text-xs text-muted">Injected Characters:</span>
                {activeChars.length === 0 ? (
                  <span className="text-xs text-muted">None assigned</span>
                ) : (
                  activeChars.map((c) => (
                    <span key={c.id} className="badge badge-violet">
                      {c.code} · {c.name}
                    </span>
                  ))
                )}
              </div>

              <div className="divider" style={{ margin: '4px 0' }} />

              <div className="stack-sm">
                <div className="row-between">
                  <h3 style={{ fontSize: 13, fontWeight: 600 }}>Generation Versions ({activeScene.versions.length})</h3>
                  <span className="font-mono text-xs text-muted">Previous takes preserved</span>
                </div>
                {activeScene.versions.length === 0 ? (
                  <p className="text-xs text-muted" style={{ margin: 0 }}>
                    No versions yet. Generate a draft to create v1.
                  </p>
                ) : (
                  activeScene.versions.map((ver) => (
                    <div
                      key={ver.id}
                      className="row-between wrap"
                      style={{
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div className="row" style={{ gap: 8 }}>
                        <span className="font-mono text-xs text-accent">v{ver.versionNumber}</span>
                        <StatusBadge status={ver.status} />
                        <span className="font-mono text-xs text-muted">
                          {ver.resolution} · {ver.durationSec}s · ${ver.estimatedCostUsd.toFixed(2)}
                        </span>
                      </div>
                      <span className="text-xs text-muted">{ver.createdAt}</span>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <p className="text-secondary text-sm">Select or add a scene to open the generator.</p>
          )}
        </section>

        {/* Right: Contextual Creative Assistant */}
        <aside className="panel stack-md studio-assistant-pane" aria-label="Creative Assistant">
          <div className="row" style={{ gap: 8 }}>
            <Bot size={17} className="text-accent" />
            <h2 style={{ fontSize: 14, fontWeight: 600 }}>Creative Assistant</h2>
          </div>
          <p className="text-xs text-muted" style={{ margin: 0 }}>
            Context-aware suggestions only. Never triggers paid video generation automatically.
          </p>

          {activeScene && activeScene.continuityWarnings.length > 0 && (
            <div className="stack-sm">
              <div className="text-xs text-warning row" style={{ gap: 5, fontWeight: 600 }}>
                <AlertTriangle size={13} />
                Continuity Warnings
              </div>
              {activeScene.continuityWarnings.map((w, i) => (
                <div key={i} className="act-card" style={{ padding: 10, borderColor: 'rgba(251,191,36,0.35)' }}>
                  <span className="text-xs text-secondary">{w}</span>
                </div>
              ))}
            </div>
          )}

          <div className="act-card stack-sm" style={{ padding: 12 }}>
            <span className="font-mono text-xs text-accent">SUGGESTION</span>
            <p className="text-xs text-secondary" style={{ margin: 0 }}>
              {assistantNote}
            </p>
          </div>

          <div className="stack-sm">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ justifyContent: 'flex-start' }}
              onClick={() =>
                setAssistantNote(
                  'Prompt tip: Specify lens focal length (35mm prime), light direction (warm key from open doorway), and one clear subject motion.',
                )
              }
            >
              <Wand2 size={13} />
              Suggest camera direction
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ justifyContent: 'flex-start' }}
              onClick={() => {
                setResolution('360p');
                setAssistantNote('Switched draft preview to 360p (~$0.023/s) to save ~67% before final upscale.');
              }}
            >
              <Sparkles size={13} />
              Optimize for draft budget
            </button>
          </div>
        </aside>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Confirm Scene Generation"
        description={
          settings.mockMode
            ? 'MOCK_MODE is active. This runs a simulated local job and logs a simulated cost without charging any API key.'
            : 'This request will reserve funds against your daily spending cap.'
        }
        confirmLabel={settings.mockMode ? 'Run Mock Generation' : `Reserve $${estimatedCost.toFixed(2)} & Generate`}
        onConfirm={handleConfirmGenerate}
        onClose={() => setConfirmOpen(false)}
      >
        <div className="act-card stack-sm">
          <div className="row-between text-xs">
            <span className="text-muted">Model</span>
            <span className="font-mono">{GEMINI_OMNI_CAPABILITIES.modelId}</span>
          </div>
          <div className="row-between text-xs">
            <span className="text-muted">Settings</span>
            <span className="font-mono">
              {aspectRatio} · {resolution} · {durationSec}s
            </span>
          </div>
          <div className="row-between text-xs">
            <span className="text-muted">Estimated cost</span>
            <span className="font-mono text-accent">${estimatedCost.toFixed(2)}</span>
          </div>
          <div className="row-between text-xs">
            <span className="text-muted">Remaining daily budget</span>
            <span className="font-mono">${remaining.toFixed(2)}</span>
          </div>
        </div>
      </ConfirmModal>
    </div>
  );
}
