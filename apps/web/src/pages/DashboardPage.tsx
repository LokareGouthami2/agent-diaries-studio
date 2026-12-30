import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Archive,
  ArrowRight,
  BookOpen,
  Copy,
  LayoutGrid,
  List,
  Play,
  Plus,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react';
import { formatTimecode, type AspectRatio } from '@agent-diaries/shared';
import { useStudioStore } from '@/stores/studioStore';
import { StatusBadge } from '@/components/StatusBadge';
import { ConfirmModal } from '@/components/ConfirmModal';

export function DashboardPage() {
  const navigate = useNavigate();
  const {
    projects,
    characters,
    scenes,
    settings,
    setActiveProject,
    addProject,
    duplicateProject,
    archiveProject,
    deleteProject,
  } = useStudioStore();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState('Short Film');
  const [newRatio, setNewRatio] = useState<AspectRatio>('16:9');
  const [newSynopsis, setNewSynopsis] = useState('');

  const activeProject = projects.find((p) => p.status === 'In Production') ?? projects[0];
  const failedCount = scenes.filter((s) => s.status === 'FAILED').length;
  const remainingBudget = Math.max(0, settings.dailyBudgetUsd - settings.dailySpentUsd);
  const budgetPct = Math.min(100, (settings.dailySpentUsd / settings.dailyBudgetUsd) * 100);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesSearch =
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.projectType.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  function handleCreateProject() {
    if (!newTitle.trim()) return;
    const id = `proj-${Date.now()}`;
    addProject({
      id,
      title: newTitle.trim(),
      projectType: newType,
      aspectRatio: newRatio,
      status: 'Story Draft',
      sceneCount: 0,
      completedScenes: 0,
      totalDurationSec: 0,
      thumbnailUrl: './assets/whispering-door.png',
      styleId: 'style-cinematic',
      updatedAtLabel: 'Just now',
      synopsis: newSynopsis.trim() || 'New creative production awaiting story breakdown.',
    });
    setNewTitle('');
    setNewSynopsis('');
    setCreateOpen(false);
    navigate('/story');
  }

  const firstName = settings.ownerName.split(' ')[0];

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="page-title">Welcome back, {firstName}</h1>
          <p className="page-subtitle">
            Your idea. Your characters. Your universe. Continue active productions or start a new film.
          </p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/story')}>
            <BookOpen size={15} />
            Draft Story
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus size={15} />
            New Project
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <section className="kpi-grid" aria-label="Studio status overview">
        <div className="panel continue-card">
          {activeProject && (
            <>
              <img src={activeProject.thumbnailUrl} alt={activeProject.title} className="continue-thumb" />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="row-between wrap" style={{ gap: 6, marginBottom: 4 }}>
                  <span className="font-mono text-xs text-accent">CONTINUE WORKING</span>
                  <span className="font-mono text-xs text-muted">
                    Scene {String(activeProject.completedScenes).padStart(2, '0')}/
                    {String(activeProject.sceneCount).padStart(2, '0')}
                  </span>
                </div>
                <h2 style={{ fontSize: 17, fontWeight: 600 }}>{activeProject.title}</h2>
                <p className="text-xs text-secondary" style={{ margin: '3px 0 12px' }}>
                  {activeProject.completedScenes} clips rendered · {formatTimecode(activeProject.totalDurationSec)}{' '}
                  assembled
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setActiveProject(activeProject.id);
                    navigate('/studio');
                  }}
                >
                  <Play size={13} />
                  Resume in Studio
                </button>
              </div>
            </>
          )}
        </div>

        <div className="panel stack-sm">
          <div className="row-between">
            <div className="row" style={{ gap: 7 }}>
              <Wallet size={15} className="text-accent" />
              <span className="font-display" style={{ fontWeight: 600, fontSize: 14 }}>
                Daily Budget
              </span>
            </div>
            <span className="font-mono text-xs text-muted">{budgetPct.toFixed(1)}% used</span>
          </div>
          <div className="row" style={{ alignItems: 'baseline', gap: 8 }}>
            <span className="font-mono" style={{ fontSize: 28, fontWeight: 600 }}>
              ${settings.dailySpentUsd.toFixed(2)}
            </span>
            <span className="font-mono text-xs text-muted">of ${settings.dailyBudgetUsd.toFixed(2)} cap</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${budgetPct}%` }} />
          </div>
          <div className="row-between text-xs text-muted font-mono">
            <span>${remainingBudget.toFixed(2)} remaining today</span>
            <span>Month: ${settings.monthlySpentUsd.toFixed(2)}</span>
          </div>
        </div>

        <div className="panel stack-sm" style={{ justifyContent: 'space-between' }}>
          <div className="row-between">
            <span className="font-display" style={{ fontWeight: 600, fontSize: 14 }}>
              Studio Health
            </span>
            {failedCount > 0 ? (
              <span className="badge badge-error">{failedCount} failed</span>
            ) : (
              <span className="badge badge-success">Healthy</span>
            )}
          </div>
          <div className="grid-2" style={{ gap: 10 }}>
            <div>
              <div className="font-mono" style={{ fontSize: 18, fontWeight: 600 }}>
                19 clips
              </div>
              <div className="text-xs text-muted">Generated today</div>
            </div>
            <div>
              <div className="font-mono" style={{ fontSize: 18, fontWeight: 600 }}>
                {settings.storageUsedGb} GB
              </div>
              <div className="text-xs text-muted">of {settings.storageLimitGb} GB media</div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ justifyContent: 'flex-start', paddingLeft: 0, color: 'var(--accent-lavender)' }}
            onClick={() => navigate('/studio')}
          >
            Inspect failed scene job
            <ArrowRight size={13} />
          </button>
        </div>
      </section>

      {/* Projects Section */}
      <section>
        <div className="section-bar">
          <div className="section-title">
            <span>Projects</span>
            <span className="badge badge-violet">{filteredProjects.length}</span>
          </div>

          <div className="row wrap" style={{ gap: 10 }}>
            <div className="search-wrap" style={{ width: 220 }}>
              <Search size={14} />
              <input
                type="text"
                className="input"
                placeholder="Search projects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search projects"
              />
            </div>

            <select
              className="select"
              style={{ width: 150 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter projects by status"
            >
              <option value="ALL">All statuses</option>
              <option value="In Production">In Production</option>
              <option value="Story Draft">Story Draft</option>
              <option value="Exported">Exported</option>
              <option value="Archived">Archived</option>
            </select>

            <div className="segmented neutral" role="group" aria-label="Project layout view">
              <button type="button" className={viewMode === 'grid' ? 'active' : ''} onClick={() => setViewMode('grid')}>
                <LayoutGrid size={13} />
                Grid
              </button>
              <button type="button" className={viewMode === 'list' ? 'active' : ''} onClick={() => setViewMode('list')}>
                <List size={13} />
                List
              </button>
            </div>
          </div>
        </div>

        {viewMode === 'grid' ? (
          <div className="projects-grid">
            {filteredProjects.map((project) => (
              <article key={project.id} className="card">
                <img src={project.thumbnailUrl} alt={project.title} className="project-thumb" />
                <div className="project-body">
                  <div className="row-between" style={{ alignItems: 'flex-start', gap: 8 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600 }}>{project.title}</h3>
                    <StatusBadge status={project.status} />
                  </div>
                  <div className="text-xs text-muted" style={{ marginTop: 4 }}>
                    {project.projectType} · {project.aspectRatio}
                  </div>
                  <div className="row wrap" style={{ gap: 6, marginTop: 12 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setActiveProject(project.id);
                        navigate('/studio');
                      }}
                    >
                      Open Studio
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      title="Duplicate project"
                      aria-label={`Duplicate ${project.title}`}
                      onClick={() => duplicateProject(project.id)}
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      title="Archive project"
                      aria-label={`Archive ${project.title}`}
                      onClick={() => archiveProject(project.id)}
                    >
                      <Archive size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      title="Delete project"
                      aria-label={`Delete ${project.title}`}
                      onClick={() => setDeleteTargetId(project.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="project-meta-footer">
                    <span>
                      {project.sceneCount} scenes · {formatTimecode(project.totalDurationSec)}
                    </span>
                    <span>{project.updatedAtLabel}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="panel table-wrap" style={{ padding: 0, marginBottom: 28 }}>
            <table className="studio-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Format</th>
                  <th>Status</th>
                  <th>Scenes</th>
                  <th>Duration</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.map((project) => (
                  <tr key={project.id}>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{project.title}</td>
                    <td className="font-mono">{project.aspectRatio}</td>
                    <td>
                      <StatusBadge status={project.status} />
                    </td>
                    <td className="font-mono">{project.sceneCount}</td>
                    <td className="font-mono">{formatTimecode(project.totalDurationSec)}</td>
                    <td className="font-mono">{project.updatedAtLabel}</td>
                    <td>
                      <div className="row" style={{ gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setActiveProject(project.id);
                            navigate('/studio');
                          }}
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          onClick={() => setDeleteTargetId(project.id)}
                          aria-label={`Delete ${project.title}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recurring Characters Preview */}
      <section>
        <div className="section-bar">
          <h2 className="section-title">Recurring Characters</h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ color: 'var(--accent-lavender)' }}
            onClick={() => navigate('/characters')}
          >
            Open Character Bible
            <ArrowRight size={13} />
          </button>
        </div>

        <div className="char-strip">
          {characters.slice(0, 4).map((char) => (
            <button
              key={char.id}
              type="button"
              className="char-mini-card"
              style={{ textAlign: 'left', width: '100%' }}
              onClick={() => navigate('/characters')}
            >
              <img src={char.avatarUrl} alt={char.name} className="char-mini-avatar" />
              <div style={{ minWidth: 0 }}>
                <div className="font-display" style={{ fontWeight: 600, fontSize: 14 }}>
                  {char.name}
                </div>
                <div className="text-xs text-muted">
                  {char.referenceUrls.length} {char.referenceUrls.length === 1 ? 'ref' : 'refs'} · {char.projectIds.length}{' '}
                  {char.projectIds.length === 1 ? 'project' : 'projects'}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Create Project Modal */}
      <ConfirmModal
        open={createOpen}
        title="Create New Project"
        description="Start with a concept, format, and aspect ratio. No video-generation credits are used."
        confirmLabel="Create & Open Story Builder"
        onConfirm={handleCreateProject}
        onClose={() => setCreateOpen(false)}
      >
        <div className="stack-md">
          <label className="field">
            <span className="field-label">Project title</span>
            <input
              type="text"
              className="input"
              placeholder="e.g. The Glass Observatory"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
          </label>
          <div className="grid-2">
            <label className="field">
              <span className="field-label">Project type</span>
              <select className="select" value={newType} onChange={(e) => setNewType(e.target.value)}>
                <option>Short Film</option>
                <option>Fantasy Short</option>
                <option>Sci-Fi Reel</option>
                <option>Documentary</option>
                <option>Product Ad</option>
                <option>Educational</option>
              </select>
            </label>
            <label className="field">
              <span className="field-label">Aspect ratio</span>
              <select
                className="select"
                value={newRatio}
                onChange={(e) => setNewRatio(e.target.value as AspectRatio)}
              >
                <option value="16:9">16:9 Horizontal</option>
                <option value="9:16">9:16 Vertical</option>
              </select>
            </label>
          </div>
          <label className="field">
            <span className="field-label">Logline / initial idea</span>
            <textarea
              className="textarea"
              placeholder="A brief one-sentence idea..."
              value={newSynopsis}
              onChange={(e) => setNewSynopsis(e.target.value)}
            />
          </label>
        </div>
      </ConfirmModal>

      {/* Delete Confirmation */}
      <ConfirmModal
        open={deleteTargetId !== null}
        title="Delete Project?"
        description="This removes the project from the current workspace view. In Stage 2, soft-delete retains history and media metadata for recovery."
        confirmLabel="Delete Project"
        danger
        onConfirm={() => {
          if (deleteTargetId) deleteProject(deleteTargetId);
          setDeleteTargetId(null);
        }}
        onClose={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
