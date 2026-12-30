import { useState } from 'react';
import { Search, Upload } from 'lucide-react';
import { DEMO_ASSETS } from '../../data/demoData';

export function LibraryPage() {
  const [query, setQuery] = useState('');
  const [originFilter, setOriginFilter] = useState('All');

  const filtered = DEMO_ASSETS.filter((a) => {
    const q = a.name.toLowerCase().includes(query.toLowerCase()) || a.tags.some((t) => t.includes(query.toLowerCase()));
    const o = originFilter === 'All' || a.origin === originFilter;
    return q && o;
  });

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Asset Library</h1>
          <p className="page-subtitle">
            Private, owner-scoped media library with clear origin labels (Uploaded, Imported, Mock Sample, Edited Export).
          </p>
        </div>
        <div className="row">
          <div style={{ position: 'relative', width: 220 }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
            <input className="input" style={{ paddingLeft: 32, height: 36 }} placeholder="Search assets or tags..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <select className="select" style={{ width: 165, height: 36 }} value={originFilter} onChange={(e) => setOriginFilter(e.target.value)}>
            <option value="All">All Origins</option>
            <option value="UPLOADED_REF">Uploaded Ref</option>
            <option value="IMPORTED">Imported</option>
            <option value="MOCK_SAMPLE">Mock Sample</option>
            <option value="EDITED_EXPORT">Edited Export</option>
          </select>
          <button type="button" className="btn btn-primary" disabled title="Server uploads connect in Stage 2">
            <Upload size={14} /> Upload
          </button>
        </div>
      </div>

      <div className="grid-4">
        {filtered.map((asset) => (
          <article key={asset.id} className="card col" style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
            <img src={asset.thumb} alt={asset.name} style={{ width: '100%', height: 140, objectFit: 'cover' }} />
            <div className="col" style={{ padding: 12, gap: 6 }}>
              <div className="text-sm truncate" style={{ fontWeight: 600 }}>{asset.name}</div>
              <div className="row-between text-xs text-muted mono">
                <span>{asset.type}</span>
                <span>{asset.size}</span>
              </div>
              <div className="row" style={{ flexWrap: 'wrap', gap: 4 }}>
                <span className="badge badge-violet">{asset.origin}</span>
                <span className="badge badge-neutral">Used in {asset.usedIn}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
