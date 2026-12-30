import { useState } from 'react';
import { Download, Film, Music, Pause, Play, Scissors, Subtitles, Volume2 } from 'lucide-react';
import { useStudioStore } from '../../stores/useStudioStore';

export function EditorPage() {
  const { scenes, projects, activeProjectId } = useStudioStore();
  const project = projects.find((p) => p.id === activeProjectId) ?? projects[0];
  const [selectedClipId, setSelectedClipId] = useState(scenes[0]?.id ?? '');
  const [playing, setPlaying] = useState(false);
  const [transition, setTransition] = useState<'cut' | 'fade' | 'crossfade'>('crossfade');
  const [subtitleText, setSubtitleText] = useState('It only pointed north once.');
  const [showExport, setShowExport] = useState(false);
  const [exportRes, setExportRes] = useState('1080p');
  const [exportedNote, setExportedNote] = useState('');

  const totalSec = scenes.reduce((acc, s) => acc + s.durationSec, 0);
  const selectedClip = scenes.find((s) => s.id === selectedClipId) ?? scenes[0];

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <span className="eyebrow">{project?.title ?? 'Project'} · Local FFmpeg Export Architecture</span>
          <h1 className="page-title mt-1">Video Editor</h1>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowExport(true)}>
          <Download size={15} /> Export MP4
        </button>
      </div>

      {exportedNote && (
        <div className="card" style={{ borderColor: 'var(--border-accent)', background: 'var(--accent-container)', padding: 12 }}>
          <span className="text-sm">{exportedNote}</span>
        </div>
      )}

      {/* Preview Monitor */}
      <div className="card col" style={{ alignItems: 'center', gap: 14, background: 'var(--bg-canvas)' }}>
        <div
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: 720,
            aspectRatio: '16 / 9',
            borderRadius: 12,
            overflow: 'hidden',
            border: '1px solid var(--border-subtle)',
            background: '#09070d',
          }}
        >
          {selectedClip?.thumbnail && (
            <img src={selectedClip.thumbnail} alt={selectedClip.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          )}
          {subtitleText && (
            <div
              style={{
                position: 'absolute',
                bottom: 20,
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(16,13,22,0.78)',
                padding: '6px 14px',
                borderRadius: 6,
                fontSize: 14,
              }}
            >
              {subtitleText}
            </div>
          )}
        </div>
        <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause size={14} /> : <Play size={14} />} {playing ? 'Pause' : 'Play'}
          </button>
          <span className="mono text-xs text-muted">00:00 / 00:{String(totalSec).padStart(2, '0')}</span>
          <span className="badge badge-neutral">Transition: {transition}</span>
        </div>
      </div>

      {/* Timeline Tracks */}
      <div className="card col" style={{ gap: 14, overflowX: 'auto' }}>
        <div className="row-between">
          <strong className="text-sm">Timeline Tracks</strong>
          <div className="row" style={{ gap: 6 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setTransition((t) => (t === 'cut' ? 'fade' : t === 'fade' ? 'crossfade' : 'cut'))}>
              <Scissors size={13} /> Transition: {transition}
            </button>
          </div>
        </div>

        <div className="col" style={{ gap: 8, minWidth: 560 }}>
          <div className="row" style={{ alignItems: 'stretch' }}>
            <div style={{ width: 110, flexShrink: 0 }} className="row text-xs text-muted">
              <Film size={13} /> Video
            </div>
            <div className="row" style={{ flex: 1, gap: 6 }}>
              {scenes.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSelectedClipId(sc.id)}
                  className={`card ${sc.id === selectedClipId ? 'card-selected' : ''}`}
                  style={{
                    flex: sc.durationSec,
                    padding: '8px 10px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    background: 'var(--bg-elevated)',
                  }}
                >
                  <div className="text-xs mono text-muted">S{String(sc.number).padStart(2, '0')} · {sc.durationSec}s</div>
                  <div className="text-xs truncate" style={{ fontWeight: 600 }}>{sc.title}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="row">
            <div style={{ width: 110, flexShrink: 0 }} className="row text-xs text-muted">
              <Volume2 size={13} /> Voiceover
            </div>
            <div className="card" style={{ flex: 1, padding: '6px 12px', background: 'rgba(124,58,237,0.16)', borderColor: 'rgba(124,58,237,0.35)' }}>
              <span className="text-xs">Narration track (attach uploaded audio or optional local Kokoro TTS)</span>
            </div>
          </div>

          <div className="row">
            <div style={{ width: 110, flexShrink: 0 }} className="row text-xs text-muted">
              <Music size={13} /> Music / SFX
            </div>
            <div className="card" style={{ flex: 1, padding: '6px 12px', background: 'var(--bg-input)' }}>
              <span className="text-xs text-muted">Forest rain ambience · 45% volume</span>
            </div>
          </div>

          <div className="row">
            <div style={{ width: 110, flexShrink: 0 }} className="row text-xs text-muted">
              <Subtitles size={13} /> Subtitles
            </div>
            <input
              className="input"
              style={{ flex: 1, padding: '6px 10px', fontSize: 12 }}
              value={subtitleText}
              onChange={(e) => setSubtitleText(e.target.value)}
              aria-label="Subtitle overlay text"
            />
          </div>
        </div>
      </div>

      {showExport && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Export MP4 video">
          <div className="modal">
            <h2 style={{ fontSize: 18 }}>Export MP4 via FFmpeg</h2>
            <p className="text-xs text-muted">
              Source clips are never modified. Real server-side FFmpeg rendering via safe <span className="mono">execFile</span> is wired in Stage 5.
            </p>
            <label className="field">
              <span className="field-label">Resolution</span>
              <select className="select" value={exportRes} onChange={(e) => setExportRes(e.target.value)}>
                <option value="720p">720p HD</option>
                <option value="1080p">1080p Full HD</option>
              </select>
            </label>
            <div className="row-between">
              <button type="button" className="btn btn-secondary" onClick={() => setShowExport(false)}>Cancel</button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setShowExport(false);
                  setExportedNote(`Export preview queued (${exportRes}, MP4). Real FFmpeg output activates in Stage 5.`);
                }}
              >
                Queue Export Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
