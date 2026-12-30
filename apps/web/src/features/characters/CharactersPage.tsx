import { useState } from 'react';
import { Lock, Plus, Search, Upload } from 'lucide-react';
import { useStudioStore } from '../../stores/useStudioStore';

export function CharactersPage() {
  const { characters, addCharacter } = useStudioStore();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(characters[0]?.id ?? '');
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState<'Protagonist' | 'Supporting' | 'Lead Specialist' | 'Recurring'>('Protagonist');
  const [summary, setSummary] = useState('');
  const [wardrobe, setWardrobe] = useState('');

  const filtered = characters.filter((c) =>
    `${c.name} ${c.code} ${c.summary}`.toLowerCase().includes(query.toLowerCase()),
  );
  const selected = characters.find((c) => c.id === selectedId) ?? filtered[0];

  const handleCreate = () => {
    if (!name.trim()) return;
    const created = {
      id: `chr-${Date.now()}`,
      code: `CHR-${String(characters.length + 30).padStart(3, '0')}`,
      name: name.trim(),
      role,
      summary: summary.trim() || 'Reusable character identity.',
      hairAndFace: 'Add facial features & hair description',
      wardrobe: wardrobe.trim() || 'Standard signature outfit',
      keyProp: 'None assigned yet',
      movementAndVoice: 'Define movement & speaking style',
      backstory: '',
      refCount: 1,
      projectsCount: 0,
      avatar: '/demo/image_1.png',
      referenceImages: ['/demo/image_1.png'],
      locked: false,
    };
    addCharacter(created);
    setSelectedId(created.id);
    setName('');
    setSummary('');
    setWardrobe('');
    setShowCreate(false);
  };

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Character Bible</h1>
          <p className="page-subtitle">
            Persistent character identities, visual traits, and reference sheets reused across projects.
          </p>
        </div>
        <div className="row">
          <div style={{ position: 'relative', width: 230 }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
            <input className="input" style={{ paddingLeft: 32, height: 36 }} placeholder="Search characters..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <button type="button" className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={15} /> New Character
          </button>
        </div>
      </div>

      <div className="split-pane-right">
        <div className="grid-2">
          {filtered.map((c) => {
            const isSel = selected?.id === c.id;
            return (
              <article
                key={c.id}
                className={`card card-interactive col ${isSel ? 'card-selected' : ''}`}
                style={{ padding: 0, overflow: 'hidden', gap: 0, cursor: 'pointer' }}
                onClick={() => setSelectedId(c.id)}
              >
                <img src={c.avatar} alt={c.name} style={{ width: '100%', height: 170, objectFit: 'cover' }} />
                <div className="col" style={{ padding: 14, gap: 8 }}>
                  <div className="row-between">
                    <strong style={{ fontSize: 16 }}>{c.name}</strong>
                    <span className="mono text-xs text-muted">{c.code}</span>
                  </div>
                  <div className="row">
                    <span className="badge badge-violet">{c.role}</span>
                    <span className="text-xs text-muted mono">{c.refCount} ref images</span>
                  </div>
                  <p className="text-xs text-secondary">{c.summary}</p>
                  <div className="row-between text-xs text-muted" style={{ paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
                    <span>Used in {c.projectsCount} projects</span>
                    <span style={{ color: isSel ? 'var(--accent-soft)' : 'var(--text-secondary)', fontWeight: 600 }}>
                      {isSel ? 'Inspecting' : 'Open Profile'}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {selected && (
          <aside className="card col" style={{ gap: 16 }}>
            <div className="row" style={{ gap: 12 }}>
              <img src={selected.avatar} alt={selected.name} style={{ width: 52, height: 52, borderRadius: 10, objectFit: 'cover' }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row text-xs mono text-muted" style={{ gap: 6 }}>
                  <span>{selected.code}</span>
                  {selected.locked && <span className="badge badge-violet"><Lock size={10} /> Locked Identity</span>}
                </div>
                <h2 style={{ fontSize: 20, marginTop: 2 }}>{selected.name}</h2>
              </div>
            </div>

            <div className="col" style={{ gap: 10 }}>
              <h3 style={{ fontSize: 14 }}>Visual Identity</h3>
              <div className="grid-2" style={{ gap: 10 }}>
                <div className="card" style={{ padding: 10, background: 'var(--bg-input)' }}>
                  <div className="text-xs" style={{ fontWeight: 600 }}>Hair &amp; Face</div>
                  <p className="text-xs text-muted mt-1">{selected.hairAndFace}</p>
                </div>
                <div className="card" style={{ padding: 10, background: 'var(--bg-input)' }}>
                  <div className="text-xs" style={{ fontWeight: 600 }}>Wardrobe</div>
                  <p className="text-xs text-muted mt-1">{selected.wardrobe}</p>
                </div>
                <div className="card" style={{ padding: 10, background: 'var(--bg-input)' }}>
                  <div className="text-xs" style={{ fontWeight: 600 }}>Key Prop</div>
                  <p className="text-xs text-muted mt-1">{selected.keyProp}</p>
                </div>
                <div className="card" style={{ padding: 10, background: 'var(--bg-input)' }}>
                  <div className="text-xs" style={{ fontWeight: 600 }}>Movement &amp; Voice</div>
                  <p className="text-xs text-muted mt-1">{selected.movementAndVoice}</p>
                </div>
              </div>
            </div>

            <div className="col" style={{ gap: 8 }}>
              <div className="row-between">
                <span className="text-sm" style={{ fontWeight: 600 }}>Reference Sheet</span>
                <span className="text-xs" style={{ color: 'var(--accent-soft)' }}>+ Upload Ref</span>
              </div>
              <div className="grid-4" style={{ gap: 8 }}>
                {selected.referenceImages.map((img, i) => (
                  <img key={i} src={img} alt="" style={{ width: '100%', height: 64, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border-subtle)' }} />
                ))}
                <div
                  className="card"
                  style={{ height: 64, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed', color: 'var(--text-muted)' }}
                >
                  <Upload size={15} />
                </div>
              </div>
              <p className="text-xs text-muted mt-1">
                Consistency Engine injects these saved traits into provider-compatible prompts (local adapters, templates, or exported prompt packs). AI consistency is always best-effort.
              </p>
            </div>
          </aside>
        )}
      </div>

      {showCreate && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Create new character">
          <div className="modal">
            <h2 style={{ fontSize: 18 }}>New Character</h2>
            <label className="field">
              <span className="field-label">Character name</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Mara Lin" />
            </label>
            <label className="field">
              <span className="field-label">Role</span>
              <select className="select" value={role} onChange={(e) => setRole(e.target.value as typeof role)}>
                <option>Protagonist</option>
                <option>Supporting</option>
                <option>Lead Specialist</option>
                <option>Recurring</option>
              </select>
            </label>
            <label className="field">
              <span className="field-label">Short description</span>
              <textarea className="textarea" value={summary} onChange={(e) => setSummary(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">Signature wardrobe</span>
              <input className="input" value={wardrobe} onChange={(e) => setWardrobe(e.target.value)} />
            </label>
            <div className="row-between">
              <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={handleCreate}>Save Character</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
