import { useState } from 'react';
import { Download, Pause, Play, Scissors, SkipBack, Volume2, VolumeX } from 'lucide-react';
import { formatTimecode, type VideoResolution } from '@agent-diaries/shared';
import { useStudioStore } from '@/stores/studioStore';
import { ConfirmModal } from '@/components/ConfirmModal';
import { StatusBadge } from '@/components/StatusBadge';

export function EditorPage() {
  const { activeProjectId, projects, timelineTracks, updateTimelineTracks, exports, addExport } = useStudioStore();
  const project = projects.find((p) => p.id === activeProjectId) ?? projects[0];

  const [selectedClipId, setSelectedClipId] = useState<string>('clip-v1');
  const [isPlaying, setIsPlaying] = useState(false);
  const [zoomPxPerSec, setZoomPxPerSec] = useState(18);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportRes, setExportRes] = useState<VideoResolution>('1080p');
  const [exportFps, setExportFps] = useState(24);
  const [exportNotice, setExportNotice] = useState('');

  const allClips = timelineTracks.flatMap((t) => t.clips);
  const selectedClip = allClips.find((c) => c.id === selectedClipId) ?? allClips[0];
  const selectedTrack = timelineTracks.find((t) => t.clips.some((c) => c.id === selectedClip?.id));
  const totalDuration = Math.max(
    1,
    ...timelineTracks.flatMap((t) => t.clips.map((c) => c.startSec + c.durationSec)),
  );

  function toggleMute(trackId: string) {
    updateTimelineTracks(
      timelineTracks.map((t) => (t.id === trackId ? { ...t, muted: !t.muted } : t)),
    );
  }

  function updateSelectedClip(patch: Partial<{ transitionIn: 'cut' | 'fade' | 'crossfade'; volume: number; label: string }>) {
    if (!selectedClip) return;
    updateTimelineTracks(
      timelineTracks.map((t) => ({
        ...t,
        clips: t.clips.map((c) => (c.id === selectedClip.id ? { ...c, ...patch } : c)),
      })),
    );
  }

  function handleExport() {
    if (!project) return;
    addExport({
      id: `exp-${Date.now()}`,
      projectId: project.id,
      fileName: `${project.title.toLowerCase().replace(/\s+/g, '-')}-${exportRes}.mp4`,
      resolution: exportRes,
      fps: exportFps,
      durationSec: totalDuration,
      status: 'COMPLETED',
      createdAtLabel: 'Just now',
      sizeLabel: '24.8 MB (UI demo)',
    });
    setExportOpen(false);
    setExportNotice('Export queued in demo mode. Real FFmpeg MP4 rendering connects in Stage 5.');
  }

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <div className="page-eyebrow">
            <span>{project?.title?.toUpperCase() ?? 'TIMELINE'}</span>
            <span>·</span>
            <span>FFmpeg Pipeline Ready (Stage 5)</span>
          </div>
          <h1 className="page-title">AI Video Editor</h1>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-primary" onClick={() => setExportOpen(true)}>
            <Download size={15} />
            Export MP4
          </button>
        </div>
      </div>

      {exportNotice && (
        <div className="panel" style={{ padding: '10px 14px', borderColor: 'var(--status-success)' }}>
          <span className="text-sm text-success">{exportNotice}</span>
        </div>
      )}

      <div className="editor-stage">
        <div className="preview-monitor">
          <div className="preview-screen">
            <img
              src={selectedClip?.thumbnailUrl ?? project?.thumbnailUrl ?? './assets/whispering-door.png'}
              alt={selectedClip?.label ?? 'Timeline preview'}
            />
            {selectedTrack?.kind === 'subtitle' && (
              <div className="preview-caption-overlay">{selectedClip?.label}</div>
            )}
          </div>
          <div className="timeline-toolbar">
            <div className="row" style={{ gap: 8 }}>
              <button type="button" className="btn btn-secondary btn-icon" aria-label="Jump to start">
                <SkipBack size={14} />
              </button>
              <button
                type="button"
                className="btn btn-primary btn-icon"
                onClick={() => setIsPlaying(!isPlaying)}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              </button>
              <span className="font-mono text-xs text-secondary">
                00:00 / {formatTimecode(totalDuration)}
              </span>
            </div>
            <div className="row" style={{ gap: 10 }}>
              <span className="text-xs text-muted">Zoom</span>
              <input
                type="range"
                min={10}
                max={32}
                value={zoomPxPerSec}
                onChange={(e) => setZoomPxPerSec(Number(e.target.value))}
                style={{ accentColor: 'var(--accent-primary)', width: 100 }}
                aria-label="Timeline zoom"
              />
            </div>
          </div>
        </div>

        {/* Clip Inspector */}
        <aside className="panel stack-md" aria-label="Selected clip inspector">
          <div className="row-between">
            <h2 style={{ fontSize: 14, fontWeight: 600 }}>Clip Inspector</h2>
            <span className="font-mono text-xs text-accent">{selectedTrack?.name ?? ''}</span>
          </div>

          {selectedClip ? (
            <>
              <label className="field">
                <span className="field-label">Label / Caption</span>
                <input
                  className="input"
                  value={selectedClip.label}
                  onChange={(e) => updateSelectedClip({ label: e.target.value })}
                />
              </label>

              <div className="grid-2 text-xs font-mono">
                <div className="act-card" style={{ padding: 10 }}>
                  <div className="text-muted">In</div>
                  <div style={{ marginTop: 2 }}>{formatTimecode(selectedClip.startSec)}</div>
                </div>
                <div className="act-card" style={{ padding: 10 }}>
                  <div className="text-muted">Duration</div>
                  <div style={{ marginTop: 2 }}>{selectedClip.durationSec}s</div>
                </div>
              </div>

              <label className="field">
                <span className="field-label">Transition In</span>
                <select
                  className="select"
                  value={selectedClip.transitionIn}
                  onChange={(e) =>
                    updateSelectedClip({
                      transitionIn: e.target.value as 'cut' | 'fade' | 'crossfade',
                    })
                  }
                >
                  <option value="cut">Cut</option>
                  <option value="fade">Fade In</option>
                  <option value="crossfade">Crossfade</option>
                </select>
              </label>

              <label className="field">
                <span className="field-label">Volume ({selectedClip.volume}%)</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={selectedClip.volume}
                  onChange={(e) => updateSelectedClip({ volume: Number(e.target.value) })}
                  style={{ accentColor: 'var(--accent-primary)' }}
                />
              </label>

              <button type="button" className="btn btn-secondary btn-sm">
                <Scissors size={13} />
                Split at Playhead (Stage 5)
              </button>
            </>
          ) : (
            <p className="text-xs text-muted">Select a clip on the timeline to edit properties.</p>
          )}
        </aside>
      </div>

      {/* Multi-Track Timeline */}
      <section className="timeline-shell" aria-label="Multi-track timeline">
        {timelineTracks.map((track) => (
          <div key={track.id} className="timeline-track-row">
            <div className="timeline-track-header">
              <span>{track.name}</span>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                style={{ width: 26, height: 26 }}
                onClick={() => toggleMute(track.id)}
                aria-label={track.muted ? `Unmute ${track.name}` : `Mute ${track.name}`}
              >
                {track.muted ? <VolumeX size={13} className="text-muted" /> : <Volume2 size={13} />}
              </button>
            </div>
            <div className="timeline-lane">
              {track.clips.map((clip) => {
                const kindClass =
                  track.kind === 'video' ? 'video' : track.kind === 'subtitle' ? 'subtitle' : 'audio';
                return (
                  <button
                    key={clip.id}
                    type="button"
                    className={`timeline-clip ${kindClass} ${selectedClip?.id === clip.id ? 'selected' : ''}`}
                    style={{ width: Math.max(110, clip.durationSec * zoomPxPerSec) }}
                    onClick={() => setSelectedClipId(clip.id)}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {clip.label}
                    </span>
                    <span className="font-mono text-xs text-muted">{clip.durationSec}s</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {/* Export History */}
      <section className="panel table-wrap" style={{ padding: 0 }}>
        <div className="row-between" style={{ padding: '14px 16px' }}>
          <h2 style={{ fontSize: 15, fontWeight: 600 }}>Export History</h2>
          <span className="text-xs text-muted">{exports.length} files</span>
        </div>
        <table className="studio-table">
          <thead>
            <tr>
              <th>Output File</th>
              <th>Resolution</th>
              <th>FPS</th>
              <th>Duration</th>
              <th>Size</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {exports.map((ex) => (
              <tr key={ex.id}>
                <td className="font-mono" style={{ color: 'var(--text-primary)' }}>{ex.fileName}</td>
                <td className="font-mono">{ex.resolution}</td>
                <td className="font-mono">{ex.fps}</td>
                <td className="font-mono">{formatTimecode(ex.durationSec)}</td>
                <td className="font-mono">{ex.sizeLabel}</td>
                <td><StatusBadge status={ex.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <ConfirmModal
        open={exportOpen}
        title="Export MP4 Production"
        description="Source clips and timeline edits remain preserved after export."
        confirmLabel="Queue Export"
        onConfirm={handleExport}
        onClose={() => setExportOpen(false)}
      >
        <div className="grid-2">
          <label className="field">
            <span className="field-label">Resolution</span>
            <select className="select" value={exportRes} onChange={(e) => setExportRes(e.target.value as VideoResolution)}>
              <option value="720p">720p HD</option>
              <option value="1080p">1080p Full HD</option>
              <option value="4K">4K UHD</option>
            </select>
          </label>
          <label className="field">
            <span className="field-label">Frame Rate</span>
            <select className="select" value={String(exportFps)} onChange={(e) => setExportFps(Number(e.target.value))}>
              <option value="24">24 FPS (Cinematic)</option>
              <option value="30">30 FPS (Social)</option>
            </select>
          </label>
        </div>
      </ConfirmModal>
    </div>
  );
}
