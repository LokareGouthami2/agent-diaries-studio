import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clapperboard, Edit3, Sparkles, UserPlus } from 'lucide-react';
import { useStudioStore } from '@/stores/studioStore';

export function StoryBuilderPage() {
  const navigate = useNavigate();
  const { activeProjectId, projects, stories, scenes, characters, styles, upsertStory } = useStudioStore();
  const project = projects.find((p) => p.id === activeProjectId) ?? projects[0];
  const existing = stories[project?.id ?? ''] ?? {
    projectId: project?.id ?? 'proj-default',
    title: project?.title ?? 'Untitled Film',
    concept: project?.synopsis ?? '',
    genre: 'Dark Fantasy',
    targetAudience: 'All-ages adventure viewers',
    tone: 'Atmospheric & Wonder',
    narrativeStyle: 'Intimate visual fable',
    targetDurationSec: 80,
    sceneCount: 8,
    dialogueDensity: 'Low' as const,
    narrationEnabled: true,
    platform: 'YouTube (16:9)' as const,
    styleId: project?.styleId ?? 'style-cinematic',
    castCharacterIds: ['chr-elias', 'chr-oren'],
    approved: false,
    acts: [
      { label: 'ACT I · BEGINNING', heading: 'Setup', summary: 'Introduce the protagonist and the ordinary world before the discovery.' },
      { label: 'ACT II · DISCOVERY', heading: 'Inciting Threshold', summary: 'A mysterious clue leads into an unexpected encounter and conflict.' },
      { label: 'ACT III · ENDING', heading: 'Resolution', summary: 'A quiet emotional turn resolves the central question.' },
    ] as [
      { label: string; heading: string; summary: string },
      { label: string; heading: string; summary: string },
      { label: string; heading: string; summary: string },
    ],
  };

  const [mode, setMode] = useState<'quick' | 'advanced'>('advanced');
  const [draft, setDraft] = useState(existing);
  const [statusNotice, setStatusNotice] = useState('');

  const projectScenes = scenes.filter((s) => s.projectId === project?.id);
  const assignedCharacters = characters.filter((c) => draft.castCharacterIds.includes(c.id));

  function handleRegenerateOutline() {
    const updated = {
      ...draft,
      approved: true,
      acts: [
        {
          label: 'ACT I · BEGINNING',
          heading: 'Opening Image',
          summary: `Grounded in "${draft.concept.slice(0, 72)}..." with ${draft.tone.toLowerCase()} pacing.`,
        },
        {
          label: 'ACT II · DISCOVERY',
          heading: 'Turning Point',
          summary: `Characters confront the central mystery shaped by the ${draft.genre} visual grammar.`,
        },
        {
          label: 'ACT III · ENDING',
          heading: 'Final Beat',
          summary: `Emotional resolution designed for ${draft.platform} (${draft.targetDurationSec}s runtime).`,
        },
      ] as [
        { label: string; heading: string; summary: string },
        { label: string; heading: string; summary: string },
        { label: string; heading: string; summary: string },
      ],
    };
    setDraft(updated);
    upsertStory(updated);
    setStatusNotice('Story outline refreshed locally. Zero video credits spent.');
  }

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <div className="page-eyebrow">
            <span>{project?.title?.toUpperCase() ?? 'PROJECT'}</span>
            <span>·</span>
            <span>Zero video credits used in story mode</span>
          </div>
          <h1 className="page-title">AI Story Director</h1>
        </div>

        <div className="header-actions">
          <div className="segmented" role="group" aria-label="Story development mode">
            <button type="button" className={mode === 'quick' ? 'active' : ''} onClick={() => setMode('quick')}>
              Quick Story
            </button>
            <button type="button" className={mode === 'advanced' ? 'active' : ''} onClick={() => setMode('advanced')}>
              Advanced Director
            </button>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              upsertStory({ ...draft, approved: true });
              navigate('/studio');
            }}
          >
            <Clapperboard size={15} />
            Send to Scene Director
          </button>
        </div>
      </div>

      {statusNotice && (
        <div className="panel" style={{ padding: '10px 14px', borderColor: 'var(--status-success)' }}>
          <span className="text-sm text-success">{statusNotice}</span>
        </div>
      )}

      <div className="split-story">
        {/* Left Controls */}
        <section className="panel stack-md">
          <label className="field">
            <span className="field-label">Core Story Idea</span>
            <textarea
              className="textarea"
              style={{ minHeight: 118 }}
              value={draft.concept}
              onChange={(e) => setDraft({ ...draft, concept: e.target.value })}
            />
          </label>

          {mode === 'advanced' && (
            <>
              <div className="grid-2">
                <label className="field">
                  <span className="field-label">Genre</span>
                  <select className="select" value={draft.genre} onChange={(e) => setDraft({ ...draft, genre: e.target.value })}>
                    <option>Dark Fantasy</option>
                    <option>Science Fiction</option>
                    <option>Documentary</option>
                    <option>Drama</option>
                    <option>Animation</option>
                  </select>
                </label>
                <label className="field">
                  <span className="field-label">Emotional Tone</span>
                  <select className="select" value={draft.tone} onChange={(e) => setDraft({ ...draft, tone: e.target.value })}>
                    <option>Atmospheric & Wonder</option>
                    <option>Tense & Urgent</option>
                    <option>Warm & Nostalgic</option>
                    <option>Calm & Reflective</option>
                  </select>
                </label>
              </div>

              <div className="grid-2">
                <label className="field">
                  <span className="field-label">Target Duration</span>
                  <select
                    className="select"
                    value={String(draft.targetDurationSec)}
                    onChange={(e) => setDraft({ ...draft, targetDurationSec: Number(e.target.value) })}
                  >
                    <option value="45">00:45 (4 scenes)</option>
                    <option value="60">01:00 (6 scenes)</option>
                    <option value="80">01:20 (8 scenes)</option>
                    <option value="120">02:00 (10 scenes)</option>
                  </select>
                </label>
                <label className="field">
                  <span className="field-label">Visual Style</span>
                  <select
                    className="select"
                    value={draft.styleId}
                    onChange={(e) => setDraft({ ...draft, styleId: e.target.value })}
                  >
                    {styles.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid-2">
                <label className="field">
                  <span className="field-label">Dialogue Density</span>
                  <select
                    className="select"
                    value={draft.dialogueDensity}
                    onChange={(e) =>
                      setDraft({ ...draft, dialogueDensity: e.target.value as 'Low' | 'Balanced' | 'High' })
                    }
                  >
                    <option value="Low">Low (visual-first)</option>
                    <option value="Balanced">Balanced</option>
                    <option value="High">High</option>
                  </select>
                </label>
                <label className="field">
                  <span className="field-label">Intended Platform</span>
                  <select
                    className="select"
                    value={draft.platform}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        platform: e.target.value as 'YouTube (16:9)' | 'Shorts / Reels (9:16)' | 'Festival Short (16:9)',
                      })
                    }
                  >
                    <option>YouTube (16:9)</option>
                    <option>Shorts / Reels (9:16)</option>
                    <option>Festival Short (16:9)</option>
                  </select>
                </label>
              </div>
            </>
          )}

          <div className="stack-sm">
            <div className="row-between">
              <span className="field-label">Assigned Cast</span>
              <button type="button" className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-lavender)' }} onClick={() => navigate('/characters')}>
                <UserPlus size={13} />
                Link Character
              </button>
            </div>
            <div className="row wrap" style={{ gap: 8 }}>
              {assignedCharacters.map((c) => (
                <div
                  key={c.id}
                  className="row"
                  style={{
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    padding: '6px 10px',
                    gap: 8,
                  }}
                >
                  <img
                    src={c.avatarUrl}
                    alt={c.name}
                    style={{ width: 22, height: 22, borderRadius: 6, objectFit: 'cover' }}
                  />
                  <span className="text-xs" style={{ fontWeight: 600 }}>
                    {c.name}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button type="button" className="btn btn-secondary" onClick={handleRegenerateOutline}>
            <Sparkles size={15} />
            Regenerate Story & Breakdown
          </button>
        </section>

        {/* Right Outline & Scene Breakdown */}
        <section className="stack-lg">
          <div className="panel">
            <div className="row-between wrap">
              <div>
                <div className="font-mono text-xs text-accent">STORY OUTLINE · EDITABLE</div>
                <h2 style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{draft.title}</h2>
              </div>
              <span className={`badge ${draft.approved ? 'badge-success' : 'badge-warning'}`}>
                {draft.approved ? 'Approved' : 'Draft'}
              </span>
            </div>

            <div className="acts-grid">
              {draft.acts.map((act, idx) => (
                <div key={act.label} className="act-card">
                  <div className="font-mono text-xs text-accent" style={{ marginBottom: 6 }}>
                    {act.label}
                  </div>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 74, background: 'transparent', borderColor: 'transparent', padding: 0 }}
                    value={act.summary}
                    onChange={(e) => {
                      const next = [...draft.acts] as typeof draft.acts;
                      next[idx] = { ...next[idx], summary: e.target.value };
                      setDraft({ ...draft, acts: next });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="section-bar">
              <h2 className="section-title">Scene Breakdown</h2>
              <span className="font-mono text-xs text-muted">
                Showing {projectScenes.length} scenes · {draft.platform}
              </span>
            </div>

            {projectScenes.length === 0 ? (
              <div className="panel text-secondary text-sm">
                No scenes drafted yet for this project. Click <strong>Regenerate Story & Breakdown</strong> or open{' '}
                <strong>Studio</strong> to add scenes manually.
              </div>
            ) : (
              projectScenes.map((sc) => (
                <article key={sc.id} className="scene-card">
                  <div className="row-between" style={{ marginBottom: 8 }}>
                    <div className="row" style={{ gap: 10 }}>
                      <span className="badge badge-violet font-mono">
                        SCENE {String(sc.sceneNumber).padStart(2, '0')}
                      </span>
                      <h3 style={{ fontSize: 15, fontWeight: 600 }}>{sc.title}</h3>
                    </div>
                    <div className="row" style={{ gap: 10 }}>
                      <span className="font-mono text-xs text-muted">
                        {sc.durationSec}s · {sc.aspectRatio}
                      </span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        aria-label={`Edit ${sc.title}`}
                        onClick={() => navigate('/studio')}
                      >
                        <Edit3 size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="text-secondary text-sm" style={{ margin: '0 0 10px' }}>
                    {sc.summary}
                  </p>
                  <div className="row wrap" style={{ gap: 8 }}>
                    <span className="badge">Camera: {sc.cameraAngle}</span>
                    {sc.dialogue && <span className="badge">Dialogue: &ldquo;{sc.dialogue}&rdquo;</span>}
                    {sc.narration && <span className="badge">Narration: &ldquo;{sc.narration}&rdquo;</span>}
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
