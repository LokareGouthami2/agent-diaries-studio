import { useState } from 'react';
import { FileAudio, FileText, Film, Image as ImageIcon, Search } from 'lucide-react';
import { useStudioStore } from '@/stores/studioStore';

export function LibraryPage() {
  const { assets } = useStudioStore();
  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState('ALL');

  const filtered = assets.filter((a) => {
    const matchesSearch =
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    const matchesKind = kindFilter === 'ALL' || a.kind === kindFilter;
    return matchesSearch && matchesKind;
  });

  function renderIcon(kind: string) {
    if (kind === 'audio') return <FileAudio size={24} className="text-success" />;
    if (kind === 'prompt-template') return <FileText size={24} className="text-accent" />;
    if (kind === 'video-clip' || kind === 'export') return <Film size={24} className="text-accent" />;
    return <ImageIcon size={24} className="text-secondary" />;
  }

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="page-title">Creative Asset Library</h1>
          <p className="page-subtitle">
            Centralized, deduplicated assets shared across projects without storing duplicate binaries.
          </p>
        </div>
        <div className="header-actions">
          <div className="search-wrap" style={{ width: 220 }}>
            <Search size={14} />
            <input
              type="text"
              className="input"
              placeholder="Search name or tag..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="select" style={{ width: 170 }} value={kindFilter} onChange={(e) => setKindFilter(e.target.value)}>
            <option value="ALL">All asset types</option>
            <option value="character-ref">Character refs</option>
            <option value="video-clip">Generated clips</option>
            <option value="audio">Audio</option>
            <option value="style-ref">Style refs</option>
            <option value="export">Exports</option>
            <option value="prompt-template">Templates</option>
          </select>
        </div>
      </div>

      <div className="projects-grid">
        {filtered.map((asset) => (
          <article key={asset.id} className="card">
            {asset.previewUrl ? (
              <img src={asset.previewUrl} alt={asset.name} className="project-thumb" />
            ) : (
              <div
                style={{
                  aspectRatio: '16 / 9',
                  background: 'var(--bg-canvas)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {renderIcon(asset.kind)}
              </div>
            )}
            <div className="project-body stack-sm">
              <div style={{ fontWeight: 600, fontSize: 13, wordBreak: 'break-word' }}>{asset.name}</div>
              <div className="text-xs text-muted">{asset.folder}</div>
              <div className="row wrap" style={{ gap: 5 }}>
                {asset.tags.map((tag) => (
                  <span key={tag} className="badge">
                    {tag}
                  </span>
                ))}
              </div>
              <div className="project-meta-footer">
                <span>{asset.sizeLabel}</span>
                <span>{asset.createdAtLabel}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
