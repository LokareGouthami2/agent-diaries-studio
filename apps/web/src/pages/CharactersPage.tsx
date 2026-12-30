import { useState } from 'react';
import { Copy, ImagePlus, Lock, Plus, Search, Upload } from 'lucide-react';
import type { CharacterProfile } from '@agent-diaries/shared';
import { useStudioStore } from '@/stores/studioStore';
import { ConfirmModal } from '@/components/ConfirmModal';

export function CharactersPage() {
  const { characters, addCharacter, duplicateCharacter } = useStudioStore();
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(characters[0]?.id ?? '');
  const [createOpen, setCreateOpen] = useState(false);

  const [name, setName] = useState('');
  const [role, setRole] = useState<CharacterProfile['role']>('Protagonist');
  const [desc, setDesc] = useState('');
  const [wardrobe, setWardrobe] = useState('');
  const [hair, setHair] = useState('');

  const filtered = characters.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase()),
  );
  const active = characters.find((c) => c.id === selectedId) ?? filtered[0];

  function handleCreate() {
    if (!name.trim()) return;
    const newChar: CharacterProfile = {
      id: `chr-${Date.now()}`,
      code: `CHR-${Math.floor(100 + Math.random() * 899)}`,
      name: name.trim(),
      role,
      shortDescription: desc.trim() || 'Reusable character identity ready for reference uploads.',
      personality: 'Defined by creator',
      backstory: '',
      hairAndFace: hair.trim() || 'To be specified',
      skinTone: 'Natural',
      wardrobe: wardrobe.trim() || 'Signature outfit',
      accessories: '',
      keyProp: 'None assigned',
      movementAndVoice: 'Natural movement & tone',
      speakingStyle: 'Conversational',
      avatarUrl: './assets/char-elias.png',
      referenceUrls: [],
      projectIds: [],
      identityLocked: true,
    };
    addCharacter(newChar);
    setSelectedId(newChar.id);
    setName('');
    setDesc('');
    setWardrobe('');
    setHair('');
    setCreateOpen(false);
  }

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="page-title">Character Bible</h1>
          <p className="page-subtitle">
            Persistent character identities, visual traits, and reference sheets reused across projects.
          </p>
        </div>
        <div className="header-actions">
          <div className="search-wrap" style={{ width: 220 }}>
            <Search size={14} />
            <input
              type="text"
              className="input"
              placeholder="Search characters..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus size={15} />
            New Character
          </button>
        </div>
      </div>

      <div className="split-characters">
        <div className="grid-2">
          {filtered.map((char) => (
            <button
              key={char.id}
              type="button"
              className={`card ${active?.id === char.id ? 'selected' : ''}`}
              style={{ textAlign: 'left', padding: 0 }}
              onClick={() => setSelectedId(char.id)}
            >
              <img src={char.avatarUrl} alt={char.name} className="project-thumb" style={{ aspectRatio: '4 / 3' }} />
              <div className="project-body">
                <div className="row-between">
                  <h2 style={{ fontSize: 16, fontWeight: 600 }}>{char.name}</h2>
                  <span className="font-mono text-xs text-muted">{char.code}</span>
                </div>
                <div className="row" style={{ gap: 8, marginTop: 6 }}>
                  <span className="badge badge-violet">{char.role}</span>
                  <span className="text-xs text-muted">
                    {char.referenceUrls.length} ref {char.referenceUrls.length === 1 ? 'image' : 'images'}
                  </span>
                </div>
                <p className="text-xs text-secondary" style={{ margin: '10px 0 0' }}>
                  {char.shortDescription}
                </p>
                <div className="project-meta-footer">
                  <span>
                    Used in {char.projectIds.length} {char.projectIds.length === 1 ? 'project' : 'projects'}
                  </span>
                  <span style={{ color: active?.id === char.id ? 'var(--accent-lavender)' : 'var(--text-primary)' }}>
                    {active?.id === char.id ? 'Inspecting' : 'Open Profile'}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {active && (
          <aside className="panel stack-md" aria-label="Selected character inspector">
            <div className="row-between" style={{ alignItems: 'flex-start' }}>
              <div className="row" style={{ gap: 12 }}>
                <img
                  src={active.avatarUrl}
                  alt={active.name}
                  style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover' }}
                />
                <div>
                  <div className="font-mono text-xs text-accent row" style={{ gap: 5 }}>
                    <span>{active.code}</span>
                    {active.identityLocked && (
                      <>
                        <span>·</span>
                        <Lock size={11} />
                        <span>LOCKED IDENTITY</span>
                      </>
                    )}
                  </div>
                  <h2 style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>{active.name}</h2>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => duplicateCharacter(active.id)}
              >
                <Copy size={13} />
                Variation
              </button>
            </div>

            <div className="divider" style={{ margin: '2px 0' }} />

            <div className="stack-sm">
              <h3 style={{ fontSize: 13, fontWeight: 600 }}>Visual Identity</h3>
              <div className="grid-2" style={{ gap: 10 }}>
                <div className="act-card" style={{ padding: 10 }}>
                  <div className="text-xs text-muted">Hair & Face</div>
                  <div className="text-xs" style={{ marginTop: 3 }}>
                    {active.hairAndFace}
                  </div>
                </div>
                <div className="act-card" style={{ padding: 10 }}>
                  <div className="text-xs text-muted">Wardrobe</div>
                  <div className="text-xs" style={{ marginTop: 3 }}>
                    {active.wardrobe}
                  </div>
                </div>
                <div className="act-card" style={{ padding: 10 }}>
                  <div className="text-xs text-muted">Key Prop</div>
                  <div className="text-xs" style={{ marginTop: 3 }}>
                    {active.keyProp}
                  </div>
                </div>
                <div className="act-card" style={{ padding: 10 }}>
                  <div className="text-xs text-muted">Movement & Voice</div>
                  <div className="text-xs" style={{ marginTop: 3 }}>
                    {active.movementAndVoice}
                  </div>
                </div>
              </div>
            </div>

            <div className="stack-sm">
              <div className="row-between">
                <h3 style={{ fontSize: 13, fontWeight: 600 }}>
                  Reference Sheet ({active.referenceUrls.length} / 6 max)
                </h3>
                <span className="text-xs text-accent row" style={{ gap: 4 }}>
                  <Upload size={12} />
                  Stage 2 Upload
                </span>
              </div>
              <div className="ref-grid">
                {[0, 1, 2, 3].map((slot) => {
                  const url = active.referenceUrls[slot];
                  return (
                    <div key={slot} className={`ref-slot ${url ? 'filled' : ''}`}>
                      {url ? <img src={url} alt={`${active.name} ref ${slot + 1}`} /> : <ImagePlus size={16} />}
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-muted" style={{ margin: 0 }}>
                Consistency Engine injects these locked traits and up to 3 reference images per character into Gemini
                Omni 1.2 Flash requests.
              </p>
            </div>
          </aside>
        )}
      </div>

      <ConfirmModal
        open={createOpen}
        title="Create Character"
        description="Save a reusable character identity that can be cast across multiple projects."
        confirmLabel="Save Character"
        onConfirm={handleCreate}
        onClose={() => setCreateOpen(false)}
      >
        <div className="stack-md">
          <div className="grid-2">
            <label className="field">
              <span className="field-label">Character name</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Mara Lin" />
            </label>
            <label className="field">
              <span className="field-label">Role</span>
              <select className="select" value={role} onChange={(e) => setRole(e.target.value as CharacterProfile['role'])}>
                <option value="Protagonist">Protagonist</option>
                <option value="Supporting">Supporting</option>
                <option value="Lead Specialist">Lead Specialist</option>
                <option value="Antagonist">Antagonist</option>
                <option value="Narrator">Narrator</option>
              </select>
            </label>
          </div>
          <label className="field">
            <span className="field-label">Short description</span>
            <textarea className="textarea" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Key visual impression and role..." />
          </label>
          <div className="grid-2">
            <label className="field">
              <span className="field-label">Hair & face</span>
              <input className="input" value={hair} onChange={(e) => setHair(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">Signature wardrobe</span>
              <input className="input" value={wardrobe} onChange={(e) => setWardrobe(e.target.value)} />
            </label>
          </div>
        </div>
      </ConfirmModal>
    </div>
  );
}
