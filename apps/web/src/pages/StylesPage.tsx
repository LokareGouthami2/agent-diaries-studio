import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { VisualStyleProfile } from '@agent-diaries/shared';
import { useStudioStore } from '@/stores/studioStore';
import { ConfirmModal } from '@/components/ConfirmModal';

export function StylesPage() {
  const { styles, addStyle } = useStudioStore();
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Custom');
  const [lighting, setLighting] = useState('');
  const [camera, setCamera] = useState('');
  const [desc, setDesc] = useState('');

  function handleCreate() {
    if (!name.trim()) return;
    const style: VisualStyleProfile = {
      id: `style-${Date.now()}`,
      name: name.trim(),
      category,
      description: desc.trim() || 'Custom reusable visual style profile.',
      colorPalette: ['#15121B', '#7C3AED', '#D2BBFF', '#E8DFEE'],
      lighting: lighting.trim() || 'Natural balanced lighting',
      texture: 'Clean filmic texture',
      camera: camera.trim() || '35mm prime, calm framing',
      promptInstructions: `${name.trim()}, ${lighting.trim() || 'natural lighting'}, ${camera.trim() || '35mm lens'}.`,
      isCustom: true,
    };
    addStyle(style);
    setName('');
    setLighting('');
    setCamera('');
    setDesc('');
    setCreateOpen(false);
  }

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="page-title">Visual Style Library</h1>
          <p className="page-subtitle">
            Reusable palette, lighting, texture, and camera profiles injected into scene prompts.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
          <Plus size={15} />
          Custom Style
        </button>
      </div>

      <div className="grid-2">
        {styles.map((style) => (
          <article key={style.id} className="card">
            {style.previewUrl && (
              <img src={style.previewUrl} alt={style.name} className="project-thumb" style={{ aspectRatio: '21 / 9' }} />
            )}
            <div className="project-body stack-sm">
              <div className="row-between">
                <h2 style={{ fontSize: 17, fontWeight: 600 }}>{style.name}</h2>
                <span className="badge badge-violet">{style.category}</span>
              </div>
              <p className="text-xs text-secondary" style={{ margin: 0 }}>
                {style.description}
              </p>

              <div className="row" style={{ gap: 6, marginTop: 4 }}>
                {style.colorPalette.map((hex) => (
                  <span
                    key={hex}
                    title={hex}
                    style={{
                      width: 24,
                      height: 16,
                      borderRadius: 4,
                      background: hex,
                      border: '1px solid var(--border-strong)',
                    }}
                  />
                ))}
              </div>

              <div className="grid-2 text-xs" style={{ gap: 8, marginTop: 6 }}>
                <div className="act-card" style={{ padding: 10 }}>
                  <div className="text-muted">Lighting</div>
                  <div style={{ marginTop: 2 }}>{style.lighting}</div>
                </div>
                <div className="act-card" style={{ padding: 10 }}>
                  <div className="text-muted">Camera</div>
                  <div style={{ marginTop: 2 }}>{style.camera}</div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <ConfirmModal
        open={createOpen}
        title="Create Custom Visual Style"
        description="Define reusable lighting, palette, and camera instructions. Note: AI video models treat style rules as guidance, not a strict guarantee."
        confirmLabel="Save Style Profile"
        onConfirm={handleCreate}
        onClose={() => setCreateOpen(false)}
      >
        <div className="stack-md">
          <div className="grid-2">
            <label className="field">
              <span className="field-label">Style name</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Watercolor Folklore" />
            </label>
            <label className="field">
              <span className="field-label">Category</span>
              <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option>Custom</option>
                <option>Live Action</option>
                <option>Animation</option>
                <option>Science Fiction</option>
                <option>Documentary</option>
                <option>Commercial</option>
              </select>
            </label>
          </div>
          <label className="field">
            <span className="field-label">Visual description</span>
            <textarea className="textarea" value={desc} onChange={(e) => setDesc(e.target.value)} />
          </label>
          <div className="grid-2">
            <label className="field">
              <span className="field-label">Lighting</span>
              <input className="input" value={lighting} onChange={(e) => setLighting(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">Camera traits</span>
              <input className="input" value={camera} onChange={(e) => setCamera(e.target.value)} />
            </label>
          </div>
        </div>
      </ConfirmModal>
    </div>
  );
}
