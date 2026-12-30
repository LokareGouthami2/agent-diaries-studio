import { useState } from 'react';
import { Search } from 'lucide-react';
import { useStudioStore } from '@/stores/studioStore';
import { StatusBadge } from '@/components/StatusBadge';

export function HistoryPage() {
  const { history } = useStudioStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = history.filter((h) => {
    const matchesSearch =
      h.prompt.toLowerCase().includes(search.toLowerCase()) ||
      h.sceneTitle.toLowerCase().includes(search.toLowerCase()) ||
      h.projectTitle.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || h.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="page-title">Prompt History & Intelligence</h1>
          <p className="page-subtitle">
            Immutable generation ledger distinguishing estimated vs. confirmed costs and simulated mock runs.
          </p>
        </div>
        <div className="header-actions">
          <div className="search-wrap" style={{ width: 230 }}>
            <Search size={14} />
            <input
              type="text"
              className="input"
              placeholder="Search prompts or scenes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="select" style={{ width: 150 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All statuses</option>
            <option value="COMPLETED">Rendered</option>
            <option value="PROCESSING">Processing</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
      </div>

      <div className="panel table-wrap" style={{ padding: 0 }}>
        <table className="studio-table">
          <thead>
            <tr>
              <th>Project / Scene</th>
              <th>Prompt</th>
              <th>Model</th>
              <th>Spec</th>
              <th>Est. / Actual</th>
              <th>Status</th>
              <th>Mode</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((entry) => (
              <tr key={entry.id}>
                <td>
                  <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{entry.projectTitle}</div>
                  <div className="text-xs text-muted">{entry.sceneTitle}</div>
                </td>
                <td style={{ maxWidth: 320 }}>
                  <div className="text-xs">{entry.prompt}</div>
                  {entry.errorMessage && (
                    <div className="text-xs text-error" style={{ marginTop: 4 }}>
                      {entry.errorMessage}
                    </div>
                  )}
                </td>
                <td className="font-mono text-xs">{entry.modelId}</td>
                <td className="font-mono text-xs">
                  {entry.resolution} · {entry.durationSec}s
                </td>
                <td className="font-mono text-xs">
                  ${entry.estimatedCostUsd.toFixed(2)} /{' '}
                  <span style={{ color: 'var(--text-primary)' }}>
                    {entry.actualCostUsd !== undefined ? `$${entry.actualCostUsd.toFixed(2)}` : '—'}
                  </span>
                </td>
                <td>
                  <StatusBadge status={entry.status} />
                </td>
                <td>
                  <span className={`badge ${entry.isSimulated ? 'badge-warning' : 'badge-success'}`}>
                    {entry.isSimulated ? 'Mock' : 'Live'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
