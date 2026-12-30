import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles, Wand2 } from 'lucide-react';
import { useStudioStore } from '../../stores/useStudioStore';

export function StoryBuilderPage() {
  const { projects, activeProjectId, characters, styles, scenes, addScene } = useStudioStore();
  const navigate = useNavigate();
  const project = projects.find((p) => p.id === activeProjectId) ?? projects[0];

  const [mode, setMode] = useState<'quick' | 'advanced'>('advanced');
  const [idea, setIdea] = useState(
    'A young boy discovers a mysterious mossy wooden door hidden inside an abandoned pine forest. When his brass compass spins toward the keyhole, the forest shifts into twilight.',
  );
  const [genre, setGenre] = useState('Dark Fantasy');
  const [tone, setTone] = useState('Atmospheric & Wonder');
  const [visualStyle, setVisualStyle] = useState(styles[0]?.name ?? 'Cinematic Realism');
  const [targetScenes, setTargetScenes] = useState('8');
  const [act1, setAct1] = useState('Elias follows his grandfather’s erratic brass compass past the boundary ridge into the mist.');
  const [act2, setAct2] = useState('He uncovers the freestanding oak door humming with violet light; Oren appears on the threshold.');
  const [act3, setAct3] = useState('Elias steps through as the forest dissolves into a starlit lantern archive.');
  const [toast, setToast] = useState('');

  const generateDraft = () => {
    addScene({
      id: `sc-${Date.now()}`,
      number: scenes.length + 1,
      title: 'Drafted Beat From Story Idea',
      summary: `${genre} beat (${tone}): ${idea.slice(0, 120)}${idea.length > 120 ? '...' : ''}`,
      prompt: `${visualStyle}, ${idea}`,
      durationSec: 10,
      aspectRatio: project?.aspectRatio ?? '16:9',
      cameraAngle: 'Medium wide',
      cameraMovement: 'Slow push in',
      lighting: 'Atmospheric twilight',
      environment: 'Primary story location',
      characterIds: characters.slice(0, 1).map((c) => c.id),
      status: 'draft',
      continuityWarnings: [],
      versionCount: 0,
      thumbnail: '/demo/image_1.png',
    });
    setToast('Added a new template-drafted scene beat. Connect optional local Ollama in Stage 3–4 for richer local LLM drafts.');
  };

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <span className="eyebrow">
            {project?.title ?? 'Project'} · Free local / template workflow · No paid API required
          </span>
          <h1 className="page-title mt-1">Story Builder</h1>
        </div>
        <div className="row" style={{ flexWrap: 'wrap' }}>
          <div className="tabs">
            <button type="button" className={`tab-btn ${mode === 'quick' ? 'active' : ''}`} onClick={() => setMode('quick')}>
              Quick Story
            </button>
            <button type="button" className={`tab-btn ${mode === 'advanced' ? 'active' : ''}`} onClick={() => setMode('advanced')}>
              Advanced Director
            </button>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/studio')}>
            Send to Scene Director <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {toast && (
        <div className="card" style={{ borderColor: 'var(--border-accent)', background: 'var(--accent-container)', padding: 12 }}>
          <span className="text-sm">{toast}</span>
        </div>
      )}

      <div className="split-pane">
        <div className="card col" style={{ gap: 14 }}>
          <label className="field">
            <span className="field-label">Core Story Idea</span>
            <textarea className="textarea" rows={5} value={idea} onChange={(e) => setIdea(e.target.value)} />
          </label>

          {mode === 'advanced' && (
            <>
              <div className="grid-2">
                <label className="field">
                  <span className="field-label">Genre</span>
                  <select className="select" value={genre} onChange={(e) => setGenre(e.target.value)}>
                    <option>Dark Fantasy</option>
                    <option>Sci-Fi</option>
                    <option>Documentary</option>
                    <option>Educational</option>
                    <option>Product Story</option>
                  </select>
                </label>
                <label className="field">
                  <span className="field-label">Emotional Tone</span>
                  <select className="select" value={tone} onChange={(e) => setTone(e.target.value)}>
                    <option>Atmospheric &amp; Wonder</option>
                    <option>Suspenseful</option>
                    <option>Warm &amp; Hopeful</option>
                    <option>Calm &amp; Analytical</option>
                  </select>
                </label>
              </div>
              <div className="grid-2">
                <label className="field">
                  <span className="field-label">Target Scenes</span>
                  <select className="select" value={targetScenes} onChange={(e) => setTargetScenes(e.target.value)}>
                    <option value="4">4 scenes (~00:40)</option>
                    <option value="8">8 scenes (~01:20)</option>
                    <option value="12">12 scenes (~02:00)</option>
                  </select>
                </label>
                <label className="field">
                  <span className="field-label">Visual Style</span>
                  <select className="select" value={visualStyle} onChange={(e) => setVisualStyle(e.target.value)}>
                    {styles.map((s) => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </label>
              </div>
            </>
          )}

          <div className="col" style={{ gap: 8 }}>
            <span className="field-label">Assigned Cast</span>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              {characters.slice(0, 2).map((c) => (
                <div key={c.id} className="badge badge-neutral" style={{ padding: '4px 10px' }}>
                  <img src={c.avatar} alt="" style={{ width: 18, height: 18, borderRadius: '50%', objectFit: 'cover' }} />
                  {c.name}
                </div>
              ))}
            </div>
          </div>

          <button type="button" className="btn btn-secondary w-full" onClick={generateDraft}>
            <Wand2 size={15} /> Draft Scene Beat (Free Template)
          </button>
        </div>

        <div className="col" style={{ gap: 16 }}>
          <div className="card col" style={{ gap: 14 }}>
            <div className="row-between">
              <div>
                <span className="eyebrow">Story Outline · Editable</span>
                <h2 style={{ fontSize: 20, marginTop: 2 }}>{project?.title ?? 'The Whispering Door'}</h2>
              </div>
              <span className="badge badge-success">Ready</span>
            </div>
            <div className="grid-3">
              <label className="card" style={{ padding: 12, background: 'var(--bg-input)' }}>
                <span className="eyebrow">Act I · Beginning</span>
                <textarea className="textarea mt-2" style={{ minHeight: 80, border: 'none', padding: 0, background: 'transparent' }} value={act1} onChange={(e) => setAct1(e.target.value)} />
              </label>
              <label className="card" style={{ padding: 12, background: 'var(--bg-input)' }}>
                <span className="eyebrow">Act II · Discovery</span>
                <textarea className="textarea mt-2" style={{ minHeight: 80, border: 'none', padding: 0, background: 'transparent' }} value={act2} onChange={(e) => setAct2(e.target.value)} />
              </label>
              <label className="card" style={{ padding: 12, background: 'var(--bg-input)' }}>
                <span className="eyebrow">Act III · Ending</span>
                <textarea className="textarea mt-2" style={{ minHeight: 80, border: 'none', padding: 0, background: 'transparent' }} value={act3} onChange={(e) => setAct3(e.target.value)} />
              </label>
            </div>
          </div>

          <div className="col" style={{ gap: 10 }}>
            <div className="row-between">
              <h2 style={{ fontSize: 18 }}>Scene Breakdown</h2>
              <span className="mono text-xs text-muted">{scenes.length} scenes · {scenes.reduce((a, b) => a + b.durationSec, 0)}s total</span>
            </div>
            {scenes.map((sc) => (
              <div key={sc.id} className="card col" style={{ gap: 8 }}>
                <div className="row-between">
                  <div className="row">
                    <span className="badge badge-violet mono">SCENE {String(sc.number).padStart(2, '0')}</span>
                    <strong style={{ fontSize: 15 }}>{sc.title}</strong>
                  </div>
                  <span className="mono text-xs text-muted">{sc.durationSec}s · {sc.aspectRatio}</span>
                </div>
                <p className="text-sm text-secondary">{sc.summary}</p>
                <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
                  <span className="badge badge-neutral">Camera: {sc.cameraMovement}</span>
                  {sc.narration && <span className="badge badge-neutral">Narration: {sc.narration}</span>}
                  {sc.dialogue && <span className="badge badge-neutral">Dialogue: {sc.dialogue}</span>}
                </div>
              </div>
            ))}
            <div className="text-xs text-muted row" style={{ gap: 6 }}>
              <Sparkles size={13} color="var(--accent-soft)" /> Story Builder works offline via structured templates and can optionally connect to a local Ollama model in Stage 4.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
