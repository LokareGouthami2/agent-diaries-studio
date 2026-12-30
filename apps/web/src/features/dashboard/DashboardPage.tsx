import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  BookOpen,
  Calendar,
  Copy,
  Film,
  Grid,
  HardDrive,
  List,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ProjectSummary } from '@agent-diaries/shared';
import { useStudioStore } from '../../stores/useStudioStore';

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function DashboardPage() {
  const {
    user,
    projects,
    characters,
    scenes,
    ideas,
    createProject,
    duplicateProject,
    archiveProject,
    deleteProject,
    setActiveProject,
  } = useStudioStore();
  const navigate = useNavigate();

  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showNewModal, setShowNewModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectSummary | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState('Fantasy Short');
  const [newRatio, setNewRatio] = useState<'16:9' | '9:16'>('16:9');

  const failedScenes = scenes.filter((s) => s.status === 'failed');
  const activeProject = projects[0];

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const matchesQ = p.title.toLowerCase().includes(query.toLowerCase()) || p.type.toLowerCase().includes(query.toLowerCase());
      const matchesStatus = statusFilter === 'All' ? p.status !== 'Archived' : p.status === statusFilter;
      return matchesQ && matchesStatus;
    });
  }, [projects, query, statusFilter]);

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    createProject(newTitle, newType, newRatio);
    setNewTitle('');
    setShowNewModal(false);
  };

  const statusBadge = (status: ProjectSummary['status']) => {
    if (status === 'Exported') return 'badge badge-success';
    if (status === 'In Production') return 'badge badge-violet';
    if (status === 'Archived') return 'badge badge-neutral';
    return 'badge badge-neutral';
  };

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user.displayName.split(' ')[0]}</h1>
          <p className="page-subtitle">
            Your idea. Your characters. Your universe. Your film. Free local-first workspace.
          </p>
        </div>
        <div className="row" style={{ flexWrap: 'wrap' }}>
          <Link to="/toolkit" className="btn btn-secondary">
            <Sparkles size={15} /> Plan Content
          </Link>
          <Link to="/story" className="btn btn-secondary">
            <BookOpen size={15} /> Draft Story
          </Link>
          <button type="button" className="btn btn-primary" onClick={() => setShowNewModal(true)}>
            <Plus size={16} /> New Project
          </button>
        </div>
      </div>

      {/* Top Row: Continue Working, Free Resource Monitor, Studio Health */}
      <section className="grid-3">
        <div className="card row" style={{ alignItems: 'center', gap: 14 }}>
          {activeProject && (
            <img
              src={activeProject.thumbnail}
              alt={activeProject.title}
              style={{ width: 96, height: 68, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }}
            />
          )}
          <div className="col" style={{ gap: 5, minWidth: 0, flex: 1 }}>
            <span className="eyebrow">
              Continue Working · Scene {String(activeProject?.clipsRendered ?? 0).padStart(2, '0')}/
              {String(activeProject?.scenesCount ?? 0).padStart(2, '0')}
            </span>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15 }} className="truncate">
              {activeProject?.title ?? 'Create your first project'}
            </div>
            <div className="text-xs text-muted mono">
              {activeProject ? `${activeProject.clipsRendered} clips · ${formatDuration(activeProject.durationSec)} total` : 'No active scenes'}
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm mt-1"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => {
                if (activeProject) setActiveProject(activeProject.id);
                navigate('/studio');
              }}
            >
              <Play size={12} /> Resume in Studio
            </button>
          </div>
        </div>

        {/* Free Usage & Resource Monitor (replaces Daily Budget / Spending!) */}
        <div className="card col" style={{ gap: 10 }}>
          <div className="row-between">
            <span className="row text-sm" style={{ fontWeight: 600 }}>
              <HardDrive size={15} color="var(--accent-soft)" /> Free Resource Monitor
            </span>
            <span className="badge badge-success">Local / Mock</span>
          </div>
          <div className="row-between" style={{ alignItems: 'baseline' }}>
            <span className="mono" style={{ fontSize: 22, fontWeight: 600 }}>14.6 GB</span>
            <span className="mono text-xs text-muted">local media storage</span>
          </div>
          <div className="meter-track">
            <div className="meter-fill" style={{ width: '29%' }} />
          </div>
          <div className="row-between text-xs text-muted">
            <span>FFmpeg: ready</span>
            <span>Ollama / TTS: optional</span>
          </div>
        </div>

        {/* Studio Health */}
        <div className="card col" style={{ gap: 10 }}>
          <div className="row-between">
            <span className="text-sm" style={{ fontWeight: 600 }}>Studio Health</span>
            {failedScenes.length > 0 ? (
              <span className="badge badge-error">{failedScenes.length} needs attention</span>
            ) : (
              <span className="badge badge-success">All clear</span>
            )}
          </div>
          <div className="grid-2" style={{ gap: 12 }}>
            <div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 600 }}>
                {scenes.filter((s) => s.status === 'completed').length} clips
              </div>
              <div className="text-xs text-muted">Imported or sample</div>
            </div>
            <div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 600 }}>{ideas.length} ideas</div>
              <div className="text-xs text-muted">In Creator Toolkit</div>
            </div>
          </div>
          <Link to="/studio" className="row text-xs" style={{ color: 'var(--accent-soft)', marginTop: 'auto' }}>
            <AlertTriangle size={13} /> Inspect scene warnings &amp; failed jobs <ArrowRight size={12} />
          </Link>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="row" style={{ flexWrap: 'wrap', gap: 10 }}>
        <Link to="/toolkit" className="btn btn-secondary btn-sm"><Calendar size={13} /> Upcoming Content</Link>
        <Link to="/toolkit?tab=scripts" className="btn btn-secondary btn-sm"><BookOpen size={13} /> Write a Script</Link>
        <Link to="/story" className="btn btn-secondary btn-sm"><Sparkles size={13} /> Create a Story</Link>
        <Link to="/studio" className="btn btn-secondary btn-sm"><Play size={13} /> Build a Video</Link>
        <Link to="/editor" className="btn btn-secondary btn-sm"><Film size={13} /> Open Editor</Link>
      </section>

      {/* Projects Section */}
      <section className="col" style={{ gap: 14 }}>
        <div className="row-between">
          <div className="row">
            <h2 style={{ fontSize: 18 }}>Projects</h2>
            <span className="badge badge-violet">{filtered.length}</span>
          </div>
          <div className="row" style={{ flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', width: 220 }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
              <input
                className="input"
                style={{ paddingLeft: 32, height: 34 }}
                placeholder="Search projects..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className="select"
              style={{ width: 140, height: 34, padding: '0 10px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter projects by status"
            >
              <option value="All">Active</option>
              <option value="In Production">In Production</option>
              <option value="Story Draft">Story Draft</option>
              <option value="Exported">Exported</option>
              <option value="Archived">Archived</option>
            </select>
            <div className="tabs">
              <button type="button" className={`tab-btn ${view === 'grid' ? 'active' : ''}`} onClick={() => setView('grid')}>
                <Grid size={13} /> Grid
              </button>
              <button type="button" className={`tab-btn ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')}>
                <List size={13} /> List
              </button>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 36 }}>
            <p className="text-secondary">No projects match your filter.</p>
            <p className="text-xs text-muted mt-1">Create a new project or clear your search filter.</p>
          </div>
        ) : view === 'grid' ? (
          <div className="grid-4">
            {filtered.map((p) => (
              <article key={p.id} className="card card-interactive col" style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
                <img
                  src={p.thumbnail}
                  alt={p.title}
                  style={{ width: '100%', height: 148, objectFit: 'cover', display: 'block', cursor: 'pointer' }}
                  onClick={() => {
                    setActiveProject(p.id);
                    navigate('/studio');
                  }}
                />
                <div className="col" style={{ padding: 14, gap: 8, flex: 1 }}>
                  <div className="row-between" style={{ alignItems: 'flex-start', gap: 6 }}>
                    <h3 style={{ fontSize: 15, lineHeight: 1.25 }}>{p.title}</h3>
                    <span className={statusBadge(p.status)}>{p.status}</span>
                  </div>
                  <div className="text-xs text-muted">
                    {p.type} · <span className="mono">{p.aspectRatio}</span>
                  </div>
                  <div
                    className="row-between text-xs text-muted mono"
                    style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}
                  >
                    <span>{p.scenesCount} scenes · {formatDuration(p.durationSec)}</span>
                    <span>{p.lastModified}</span>
                  </div>
                  <div className="row" style={{ gap: 4 }}>
                    <button type="button" className="btn btn-ghost btn-sm" title="Duplicate project" onClick={() => duplicateProject(p.id)}>
                      <Copy size={13} />
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" title="Archive project" onClick={() => archiveProject(p.id)}>
                      <Archive size={13} />
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" title="Delete project" onClick={() => setDeleteTarget(p)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="col" style={{ gap: 8 }}>
            {filtered.map((p) => (
              <div key={p.id} className="card card-interactive row-between" style={{ padding: 12 }}>
                <div className="row" style={{ minWidth: 0 }}>
                  <img src={p.thumbnail} alt={p.title} style={{ width: 64, height: 42, objectFit: 'cover', borderRadius: 6 }} />
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>{p.title}</div>
                    <div className="text-xs text-muted">{p.type} · {p.aspectRatio} · {p.scenesCount} scenes</div>
                  </div>
                </div>
                <div className="row">
                  <span className={statusBadge(p.status)}>{p.status}</span>
                  <span className="mono text-xs text-muted">{formatDuration(p.durationSec)}</span>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setActiveProject(p.id); navigate('/studio'); }}>
                    Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recurring Characters & Upcoming Ideas */}
      <section className="grid-2">
        <div className="col" style={{ gap: 12 }}>
          <div className="row-between">
            <h2 style={{ fontSize: 18 }}>Recurring Characters</h2>
            <Link to="/characters" className="text-xs" style={{ color: 'var(--accent-soft)' }}>Open Character Bible →</Link>
          </div>
          <div className="grid-2" style={{ gap: 10 }}>
            {characters.slice(0, 4).map((c) => (
              <Link key={c.id} to="/characters" className="card card-interactive row" style={{ padding: 10, gap: 10 }}>
                <img src={c.avatar} alt={c.name} style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }} />
                <div style={{ minWidth: 0 }}>
                  <div className="text-sm truncate" style={{ fontWeight: 600 }}>{c.name}</div>
                  <div className="text-xs text-muted mono">{c.refCount} refs · {c.projectsCount} proj</div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="col" style={{ gap: 12 }}>
          <div className="row-between">
            <h2 style={{ fontSize: 18 }}>Upcoming Content &amp; Backlog</h2>
            <Link to="/toolkit?tab=calendar" className="text-xs" style={{ color: 'var(--accent-soft)' }}>Open Calendar →</Link>
          </div>
          <div className="col" style={{ gap: 8 }}>
            {ideas.slice(0, 3).map((idea) => (
              <div key={idea.id} className="card row-between" style={{ padding: 12 }}>
                <div style={{ minWidth: 0 }}>
                  <div className="text-sm truncate" style={{ fontWeight: 600 }}>{idea.title}</div>
                  <div className="text-xs text-muted">{idea.platform} · {idea.pillar}</div>
                </div>
                <span className="badge badge-neutral">{idea.status}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* New Project Modal */}
      {showNewModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Create new project">
          <div className="modal">
            <h2 style={{ fontSize: 20 }}>Create New Project</h2>
            <label className="field">
              <span className="field-label">Project title</span>
              <input className="input" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g. Midnight Lantern" />
            </label>
            <div className="grid-2">
              <label className="field">
                <span className="field-label">Project type</span>
                <select className="select" value={newType} onChange={(e) => setNewType(e.target.value)}>
                  <option>Fantasy Short</option>
                  <option>Sci-Fi Reel</option>
                  <option>YouTube Explainer</option>
                  <option>Documentary</option>
                  <option>Stop-Motion</option>
                  <option>Product Demo</option>
                </select>
              </label>
              <label className="field">
                <span className="field-label">Aspect ratio</span>
                <select className="select" value={newRatio} onChange={(e) => setNewRatio(e.target.value as '16:9' | '9:16')}>
                  <option value="16:9">16:9 Horizontal</option>
                  <option value="9:16">9:16 Vertical</option>
                </select>
              </label>
            </div>
            <div className="row-between mt-2">
              <button type="button" className="btn btn-secondary" onClick={() => setShowNewModal(false)}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={handleCreate}>Create Project</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Confirm project deletion">
          <div className="modal">
            <h2 style={{ fontSize: 18 }}>Delete “{deleteTarget.title}”?</h2>
            <p className="text-sm text-muted">
              This removes the project from your Stage 1 demo workspace. In Stage 2, projects use soft-delete recovery.
            </p>
            <div className="row-between">
              <button type="button" className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  deleteProject(deleteTarget.id);
                  setDeleteTarget(null);
                }}
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
