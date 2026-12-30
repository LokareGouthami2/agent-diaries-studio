import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  Calendar,
  CheckSquare,
  Compass,
  Image as ImageIcon,
  Lightbulb,
  Palette,
  PenTool,
  Plus,
  Repeat,
} from 'lucide-react';
import { useStudioStore } from '../../stores/useStudioStore';

type ToolkitTab =
  | 'strategy'
  | 'ideas'
  | 'scripts'
  | 'repurpose'
  | 'thumbnails'
  | 'brand'
  | 'calendar'
  | 'journal';

const TABS: Array<{ id: ToolkitTab; label: string; icon: typeof Compass }> = [
  { id: 'strategy', label: 'Strategy Planner', icon: Compass },
  { id: 'ideas', label: 'Idea Research', icon: Lightbulb },
  { id: 'scripts', label: 'Hook & Script Studio', icon: PenTool },
  { id: 'repurpose', label: 'Repurpose Studio', icon: Repeat },
  { id: 'thumbnails', label: 'Thumbnail Planner', icon: ImageIcon },
  { id: 'brand', label: 'Brand Kit', icon: Palette },
  { id: 'calendar', label: 'Publishing Calendar', icon: Calendar },
  { id: 'journal', label: 'Performance Journal', icon: BarChart3 },
];

export function CreatorToolkitPage() {
  const [params, setParams] = useSearchParams();
  const initialTab = (params.get('tab') as ToolkitTab) || 'strategy';
  const [tab, setTab] = useState<ToolkitTab>(TABS.some((t) => t.id === initialTab) ? initialTab : 'strategy');

  const { user, ideas, performance, brandNotes, addIdea, updateIdeaStatus, addPerformance, updateBrandNotes } =
    useStudioStore();

  const [newIdeaTitle, setNewIdeaTitle] = useState('');
  const [newIdeaPlatform, setNewIdeaPlatform] = useState('YouTube');
  const [newIdeaPillar, setNewIdeaPillar] = useState('Workflow Tutorials');
  const [scriptTopic, setScriptTopic] = useState('How to keep character wardrobe consistent across 4 scenes');
  const [scriptHook, setScriptHook] = useState('Most indie AI shorts break in Scene 2—not because of the prompt, because of one missing note.');
  const [repurposeInput, setRepurposeInput] = useState('Start with a single clear conflict. Keep your character prop visible. Match the lighting temperature across adjacent cuts.');
  const [perfTitle, setPerfTitle] = useState('');
  const [perfViews, setPerfViews] = useState('0');
  const [perfSaves, setPerfSaves] = useState('0');
  const [checklist, setChecklist] = useState<Record<string, boolean>>({
    hook: true,
    captions: false,
    thumbnail: true,
    altText: false,
    cta: true,
  });

  const selectTab = (next: ToolkitTab) => {
    setTab(next);
    setParams({ tab: next });
  };

  const handleAddIdea = () => {
    if (!newIdeaTitle.trim()) return;
    addIdea({
      id: `idea-${Date.now()}`,
      title: newIdeaTitle.trim(),
      platform: newIdeaPlatform,
      pillar: newIdeaPillar,
      status: 'idea',
      sourceType: 'manual',
      tags: ['creator'],
      notes: '',
    });
    setNewIdeaTitle('');
  };

  const handleAddPerf = () => {
    if (!perfTitle.trim()) return;
    addPerformance({
      id: `perf-${Date.now()}`,
      title: perfTitle.trim(),
      platform: 'YouTube',
      publishDate: new Date().toISOString().slice(0, 10),
      views: Math.max(0, Number(perfViews) || 0),
      likes: 0,
      comments: 0,
      shares: 0,
      saves: Math.max(0, Number(perfSaves) || 0),
      watchTimeSec: 0,
      notes: 'Manual entry.',
    });
    setPerfTitle('');
    setPerfViews('0');
    setPerfSaves('0');
  };

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <span className="eyebrow">Creator Toolkit · Free Templates &amp; Local Workflows</span>
          <h1 className="page-title mt-1">Plan, Script, Repurpose &amp; Track</h1>
          <p className="page-subtitle">
            Everything stays in your private account. Zero paid APIs, zero fabricated analytics.
          </p>
        </div>
      </div>

      <div className="tabs" style={{ width: '100%' }}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`tab-btn ${tab === id ? 'active' : ''}`}
            onClick={() => selectTab(id)}
          >
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>

      {tab === 'strategy' && (
        <div className="grid-3">
          <div className="card col">
            <span className="eyebrow">Creator Profile</span>
            <h3 style={{ fontSize: 16 }}>{user.niche}</h3>
            <p className="text-sm text-muted">Audience: {user.audience}</p>
            <p className="text-xs text-secondary mt-1">Goal: {user.goal}</p>
            <div className="row mt-2" style={{ flexWrap: 'wrap', gap: 6 }}>
              {user.platforms.map((p) => (
                <span key={p} className="badge badge-violet">{p}</span>
              ))}
            </div>
          </div>
          <div className="card col">
            <span className="eyebrow">Content Pillars</span>
            <div className="col" style={{ gap: 8 }}>
              {['Workflow Tutorials', 'Directing Tips', 'Behind the Scenes', 'Free Tool Guides'].map((p) => (
                <div key={p} className="row-between" style={{ padding: '6px 10px', background: 'var(--bg-input)', borderRadius: 8 }}>
                  <span className="text-sm">{p}</span>
                  <span className="badge badge-neutral">Active</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card col">
            <span className="eyebrow">Workspace Templates</span>
            <p className="text-xs text-muted">Reusable starter frameworks for zero-cost planning:</p>
            <div className="col" style={{ gap: 6 }}>
              {['YouTube Short (45–60s)', 'Instagram Reel (30s)', 'Educational Explainer', 'Story-Based Short Film'].map((tpl) => (
                <div key={tpl} className="badge badge-neutral" style={{ justifyContent: 'space-between', padding: '7px 10px', borderRadius: 8 }}>
                  {tpl}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'ideas' && (
        <div className="col" style={{ gap: 16 }}>
          <div className="card row" style={{ flexWrap: 'wrap', gap: 10 }}>
            <input className="input" style={{ flex: 2, minWidth: 220 }} placeholder="Add a new content idea..." value={newIdeaTitle} onChange={(e) => setNewIdeaTitle(e.target.value)} />
            <select className="select" style={{ width: 150 }} value={newIdeaPlatform} onChange={(e) => setNewIdeaPlatform(e.target.value)}>
              <option>YouTube</option>
              <option>YouTube Shorts</option>
              <option>Instagram Reels</option>
              <option>TikTok</option>
            </select>
            <select className="select" style={{ width: 170 }} value={newIdeaPillar} onChange={(e) => setNewIdeaPillar(e.target.value)}>
              <option>Workflow Tutorials</option>
              <option>Directing Tips</option>
              <option>Behind the Scenes</option>
              <option>Free Tool Guides</option>
            </select>
            <button type="button" className="btn btn-primary" onClick={handleAddIdea}>
              <Plus size={14} /> Save Idea
            </button>
          </div>
          <div className="grid-2">
            {ideas.map((idea) => (
              <div key={idea.id} className="card col" style={{ gap: 8 }}>
                <div className="row-between">
                  <span className="badge badge-violet">{idea.platform}</span>
                  <span className="badge badge-neutral">{idea.sourceType === 'manual' ? 'User Note' : 'Template Suggestion'}</span>
                </div>
                <strong style={{ fontSize: 15 }}>{idea.title}</strong>
                {idea.notes && <p className="text-xs text-muted">{idea.notes}</p>}
                <div className="row-between mt-1">
                  <span className="text-xs text-muted">{idea.pillar}</span>
                  <select
                    className="select"
                    style={{ width: 130, padding: '4px 8px', fontSize: 12 }}
                    value={idea.status}
                    onChange={(e) => updateIdeaStatus(idea.id, e.target.value as typeof idea.status)}
                    aria-label={`Status for ${idea.title}`}
                  >
                    <option value="idea">idea</option>
                    <option value="researching">researching</option>
                    <option value="scripting">scripting</option>
                    <option value="ready">ready</option>
                    <option value="filming">filming</option>
                    <option value="editing">editing</option>
                    <option value="scheduled">scheduled</option>
                    <option value="published">published</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'scripts' && (
        <div className="split-pane">
          <div className="card col" style={{ gap: 12 }}>
            <span className="eyebrow">Hook &amp; Script Builder</span>
            <label className="field">
              <span className="field-label">Topic</span>
              <input className="input" value={scriptTopic} onChange={(e) => setScriptTopic(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">Opening Hook</span>
              <textarea className="textarea" value={scriptHook} onChange={(e) => setScriptHook(e.target.value)} />
            </label>
            <p className="text-xs text-muted">
              Uses free deterministic frameworks. No content is published automatically without your explicit approval.
            </p>
          </div>
          <div className="card col" style={{ gap: 12 }}>
            <div className="row-between">
              <h3 style={{ fontSize: 16 }}>Editable Draft Structure</h3>
              <span className="badge badge-neutral">Version v1</span>
            </div>
            <div className="card" style={{ padding: 12, background: 'var(--bg-input)' }}>
              <div className="eyebrow">00–05s · Hook</div>
              <p className="text-sm mt-1">{scriptHook}</p>
            </div>
            <div className="card" style={{ padding: 12, background: 'var(--bg-input)' }}>
              <div className="eyebrow">05–40s · Core Breakdown</div>
              <p className="text-sm mt-1 text-secondary">
                1. Lock wardrobe &amp; key prop in Character Bible. 2. Check lighting shifts before assembling Scene 2 and Scene 3. 3. Keep one reusable prompt block per character.
              </p>
            </div>
            <div className="card" style={{ padding: 12, background: 'var(--bg-input)' }}>
              <div className="eyebrow">40–55s · Call to Action</div>
              <p className="text-sm mt-1 text-secondary">{brandNotes.cta}</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'repurpose' && (
        <div className="grid-2">
          <div className="card col" style={{ gap: 12 }}>
            <span className="eyebrow">Source Script or Transcript</span>
            <textarea className="textarea" rows={6} value={repurposeInput} onChange={(e) => setRepurposeInput(e.target.value)} />
            <p className="text-xs text-muted">
              Automatic video transcription requires optional local <span className="mono">whisper.cpp</span> (not yet detected). Paste a transcript or script to build drafts for free.
            </p>
          </div>
          <div className="card col" style={{ gap: 10 }}>
            <span className="eyebrow">Platform Output Drafts</span>
            <div className="card" style={{ padding: 12, background: 'var(--bg-input)' }}>
              <strong className="text-sm">Carousel Outline (4 Slides)</strong>
              <p className="text-xs text-muted mt-1">Slide 1: Single conflict · Slide 2: Visible key prop · Slide 3: Match lighting temp · Slide 4: Save checklist</p>
            </div>
            <div className="card" style={{ padding: 12, background: 'var(--bg-input)' }}>
              <strong className="text-sm">Short Caption Draft</strong>
              <p className="text-xs text-muted mt-1">{repurposeInput.slice(0, 140)} {brandNotes.cta}</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'thumbnails' && (
        <div className="grid-2">
          <div className="card col" style={{ gap: 10 }}>
            <span className="eyebrow">Composition Preview</span>
            <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
              <img src="/demo/image_1.png" alt="Thumbnail preview" style={{ width: '100%', height: 220, objectFit: 'cover', display: 'block' }} />
              <div style={{ position: 'absolute', left: 16, bottom: 16, background: 'rgba(16,13,22,0.82)', padding: '8px 12px', borderRadius: 8, borderLeft: `4px solid ${user.brandPrimary}` }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>FREE FILM WORKFLOW</div>
              </div>
            </div>
          </div>
          <div className="card col" style={{ gap: 10 }}>
            <span className="eyebrow">Title Alternatives</span>
            <div className="card" style={{ padding: 10, background: 'var(--bg-input)' }}>How I Build Short Films With Zero Paid APIs</div>
            <div className="card" style={{ padding: 10, background: 'var(--bg-input)' }}>My Free Character Bible &amp; Storyboard Setup</div>
            <div className="card" style={{ padding: 10, background: 'var(--bg-input)' }}>From One Idea to MP4 Export (Local-First)</div>
          </div>
        </div>
      )}

      {tab === 'brand' && (
        <div className="card col" style={{ gap: 14, maxWidth: 760 }}>
          <span className="eyebrow">Creator Brand Kit</span>
          <label className="field">
            <span className="field-label">Creator bio</span>
            <textarea className="textarea" value={brandNotes.bio} onChange={(e) => updateBrandNotes({ bio: e.target.value })} />
          </label>
          <div className="grid-2">
            <label className="field">
              <span className="field-label">Brand voice</span>
              <input className="input" value={brandNotes.voice} onChange={(e) => updateBrandNotes({ voice: e.target.value })} />
            </label>
            <label className="field">
              <span className="field-label">Reusable Call to Action</span>
              <input className="input" value={brandNotes.cta} onChange={(e) => updateBrandNotes({ cta: e.target.value })} />
            </label>
          </div>
          <div className="row">
            <span className="badge badge-violet mono">Primary {user.brandPrimary}</span>
            <span className="badge badge-neutral mono">Accent {user.brandAccent}</span>
          </div>
        </div>
      )}

      {tab === 'calendar' && (
        <div className="split-pane-right">
          <div className="col" style={{ gap: 10 }}>
            {ideas.map((idea) => (
              <div key={idea.id} className="card row-between">
                <div>
                  <strong className="text-sm">{idea.title}</strong>
                  <div className="text-xs text-muted">{idea.platform} · {idea.scheduledDate || 'Unscheduled'}</div>
                </div>
                <span className="badge badge-violet">{idea.status}</span>
              </div>
            ))}
          </div>
          <div className="card col" style={{ gap: 10 }}>
            <div className="row"><CheckSquare size={15} color="var(--accent-soft)" /> <strong className="text-sm">Publishing Checklist</strong></div>
            {[
              ['hook', 'Strong opening 3-second hook'],
              ['captions', 'Captions / subtitles verified'],
              ['thumbnail', 'Thumbnail title legible on mobile'],
              ['altText', 'Description & chapters drafted'],
              ['cta', 'Brand Kit CTA included'],
            ].map(([key, label]) => (
              <label key={key} className="row text-sm text-secondary" style={{ cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={!!checklist[key]}
                  onChange={() => setChecklist((c) => ({ ...c, [key]: !c[key] }))}
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      )}

      {tab === 'journal' && (
        <div className="col" style={{ gap: 16 }}>
          <div className="card row" style={{ flexWrap: 'wrap', gap: 10 }}>
            <input className="input" style={{ flex: 2, minWidth: 200 }} placeholder="Published post title..." value={perfTitle} onChange={(e) => setPerfTitle(e.target.value)} />
            <input className="input mono" style={{ width: 110 }} type="number" placeholder="Views" value={perfViews} onChange={(e) => setPerfViews(e.target.value)} />
            <input className="input mono" style={{ width: 110 }} type="number" placeholder="Saves" value={perfSaves} onChange={(e) => setPerfSaves(e.target.value)} />
            <button type="button" className="btn btn-primary" onClick={handleAddPerf}>Log Entry</button>
          </div>
          <p className="text-xs text-muted">
            All charts and rows below reflect only data you manually enter. Agent Diaries never fabricates analytics or promises growth.
          </p>
          <div className="col" style={{ gap: 10 }}>
            {performance.map((entry) => {
              const maxViews = Math.max(...performance.map((p) => p.views), 1);
              return (
                <div key={entry.id} className="card col" style={{ gap: 8 }}>
                  <div className="row-between">
                    <div>
                      <strong className="text-sm">{entry.title}</strong>
                      <div className="text-xs text-muted">{entry.platform} · {entry.publishDate}</div>
                    </div>
                    <div className="row mono text-xs">
                      <span>{entry.views.toLocaleString()} views</span>
                      <span className="badge badge-violet">{entry.saves} saves</span>
                    </div>
                  </div>
                  <div className="meter-track">
                    <div className="meter-fill" style={{ width: `${Math.round((entry.views / maxViews) * 100)}%` }} />
                  </div>
                  {entry.notes && <div className="text-xs text-muted">{entry.notes}</div>}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
