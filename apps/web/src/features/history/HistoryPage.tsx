import { useState } from 'react';
import { DEMO_HISTORY } from '../../data/demoData';

export function HistoryPage() {
  const [statusFilter, setStatusFilter] = useState('All');
  const rows = DEMO_HISTORY.filter((h) => statusFilter === 'All' || h.status === statusFilter);

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Prompt &amp; Generation History</h1>
          <p className="page-subtitle">
            Non-financial log of prompts, provider origins, durations, statuses, and preserved versions.
          </p>
        </div>
        <select className="select" style={{ width: 150, height: 36 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      <div className="col" style={{ gap: 10 }}>
        {rows.map((item) => (
          <div key={item.id} className="card col" style={{ gap: 8 }}>
            <div className="row-between">
              <div className="row">
                <strong>{item.scene}</strong>
                <span className="text-xs text-muted">· {item.project}</span>
              </div>
              <div className="row">
                <span className="badge badge-violet">{item.origin}</span>
                <span className={`badge ${item.status === 'completed' ? 'badge-success' : 'badge-error'}`}>{item.status}</span>
                <span className="mono text-xs text-muted">{item.durationSec}s</span>
              </div>
            </div>
            <p className="text-sm text-secondary">{item.prompt}</p>
            {item.error && <div className="text-xs" style={{ color: 'var(--error)' }}>Reason: {item.error}</div>}
            <div className="row-between text-xs text-muted mono">
              <span>{item.provider}</span>
              <span>{item.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
