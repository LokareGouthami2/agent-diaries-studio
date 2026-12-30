import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useStudioStore } from '../../stores/useStudioStore';

export function StylesPage() {
  const { styles, addStyle } = useStudioStore();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Custom');
  const [description, setDescription] = useState('');
  const [lighting, setLighting] = useState('');

  const handleSave = () => {
    if (!name.trim()) return;
    addStyle({
      id: `sty-${Date.now()}`,
      name: name.trim(),
      category,
      description: description.trim() || 'Custom reusable visual style profile.',
      palette: ['#15121B', '#7C3AED', '#D2BBFF', '#E8DFEE'],
      lighting: lighting.trim() || 'Balanced soft key light',
      texture: 'Custom surface detail',
      camera: 'Standard cinematic framing',
      promptInstructions: description.trim() || name.trim(),
    });
    setName('');
    setDescription('');
    setLighting('');
    setShowCreate(false);
  };

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Visual Style Library</h1>
          <p className="page-subtitle">
            Reusable look profiles stored as prompt instructions and palette guidance. Selecting a style name does not guarantee identical model output.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={15} /> Custom Style
        </button>
      </div>

      <div className="grid-2">
        {styles.map((st) => (
          <article key={st.id} className="card col" style={{ gap: 12 }}>
            <div className="row-between">
              <h2 style={{ fontSize: 18 }}>{st.name}</h2>
              <span className="badge badge-violet">{st.category}</span>
            </div>
            <p className="text-sm text-secondary">{st.description}</p>
            <div className="row" style={{ gap: 6 }}>
              {st.palette.map((hex) => (
                <div key={hex} className="row" style={{ gap: 4, padding: '3px 7px', background: 'var(--bg-input)', borderRadius: 6, border: '1px solid var(--border-subtle)' }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: hex, display: 'inline-block' }} />
                  <span className="mono text-xs">{hex}</span>
                </div>
              ))}
            </div>
            <div className="grid-2 text-xs text-muted" style={{ gap: 8 }}>
              <div><strong className="text-secondary">Lighting:</strong> {st.lighting}</div>
              <div><strong className="text-secondary">Camera:</strong> {st.camera}</div>
            </div>
          </article>
        ))}
      </div>

      {showCreate && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Create custom visual style">
          <div className="modal">
            <h2 style={{ fontSize: 18 }}>Create Custom Style</h2>
            <label className="field">
              <span className="field-label">Style name</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Moody Watercolor" />
            </label>
            <label className="field">
              <span className="field-label">Category</span>
              <input className="input" value={category} onChange={(e) => setCategory(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">Visual description &amp; prompt guidance</span>
              <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">Lighting notes</span>
              <input className="input" value={lighting} onChange={(e) => setLighting(e.target.value)} />
            </label>
            <div className="row-between">
              <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={handleSave}>Save Style</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
