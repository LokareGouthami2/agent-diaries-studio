import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  Clapperboard,
  Film,
  FolderOpen,
  History,
  LayoutGrid,
  Menu,
  Palette,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useStudioStore } from '@/stores/studioStore';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/studio', label: 'Studio', icon: Film },
  { to: '/story', label: 'Story Builder', icon: BookOpen },
  { to: '/characters', label: 'Characters', icon: Users },
  { to: '/styles', label: 'Visual Styles', icon: Palette },
  { to: '/editor', label: 'Editor', icon: Clapperboard },
  { to: '/library', label: 'Asset Library', icon: FolderOpen },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { settings } = useStudioStore();
  const initials = settings.ownerName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="studio-shell">
      <div
        className={`mobile-backdrop ${drawerOpen ? 'open' : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />

      <aside className={`studio-sidebar ${drawerOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="row-between" style={{ alignItems: 'flex-start' }}>
          <div className="brand-row">
            <div className="brand-mark">
              <Clapperboard size={18} />
            </div>
            <div>
              <div className="brand-title">Agent Diaries</div>
              <div className="brand-subtitle">Studio</div>
            </div>
          </div>
          {drawerOpen && (
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setDrawerOpen(false)}
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="provider-card">
            <div className="provider-card-head">
              <span>PROVIDER</span>
              <span className={settings.mockMode ? 'text-warning' : 'text-success'}>
                <span className="status-dot" style={{ marginRight: 5 }} />
                {settings.mockMode ? 'Mock Mode' : 'Online'}
              </span>
            </div>
            <div className="font-mono text-xs" style={{ color: 'var(--text-primary)' }}>
              gemini-omni-1.2-flash
            </div>
          </div>

          <div className="owner-row">
            <div className="owner-avatar">{initials}</div>
            <div style={{ minWidth: 0 }}>
              <div className="font-display" style={{ fontSize: 13, fontWeight: 600 }}>
                {settings.ownerName}
              </div>
              <div className="text-xs text-muted">Studio Owner</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="studio-main">
        <header className="mobile-topbar">
          <div className="row">
            <div className="brand-mark" style={{ width: 28, height: 28 }}>
              <Clapperboard size={15} />
            </div>
            <span className="font-display" style={{ fontWeight: 700 }}>
              Agent Diaries Studio
            </span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={18} />
          </button>
        </header>

        <main className="studio-content">{children}</main>
      </div>
    </div>
  );
}
