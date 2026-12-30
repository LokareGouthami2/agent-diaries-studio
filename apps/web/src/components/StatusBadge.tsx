import type { GenerationStatus, ProjectStatus } from '@agent-diaries/shared';

export function StatusBadge({ status }: { status: GenerationStatus | ProjectStatus }) {
  switch (status) {
    case 'COMPLETED':
    case 'Exported':
    case 'Ready to Export':
      return (
        <span className="badge badge-success">
          <span className="status-dot" />
          {status === 'COMPLETED' ? 'Rendered' : status}
        </span>
      );
    case 'In Production':
      return <span className="badge badge-violet">{status}</span>;
    case 'PROCESSING':
      return (
        <span className="badge badge-violet">
          <span className="status-dot pulsing" />
          Processing
        </span>
      );
    case 'QUEUED':
    case 'PENDING':
      return (
        <span className="badge badge-warning">
          <span className="status-dot" />
          {status === 'QUEUED' ? 'Queued' : 'Pending'}
        </span>
      );
    case 'FAILED':
      return (
        <span className="badge badge-error">
          <span className="status-dot" />
          Failed
        </span>
      );
    case 'CANCELLED':
    case 'Archived':
    case 'Story Draft':
    default:
      return <span className="badge">{status}</span>;
  }
}
