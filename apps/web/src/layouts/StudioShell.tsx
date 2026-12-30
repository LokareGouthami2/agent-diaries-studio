import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Clapperboard,
  Film,
  FolderOpen,
  History,
  LayoutGrid,
  LogOut,
  Menu,
  Palette,
  Settings,
  Sparkles,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useStudioStore } from '../stores/useStudioStore';

export function StudioShell() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user, logoutDemo } = useStudioStore();
  const navigate = useNavigate();

  const initials = user.displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logoutDemo();
    navigate('/welcome');
  };

  const close = () => setDrawerOpen(false);

  return (
    <div className="studio-shell">
      <div
        className={`drawer-overlay ${drawerOpen ? 'open' : ''}`}
        onClick={close}
        aria-hidden="true"
      />

      <aside className={`studio-rail ${drawerOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="row-between" style={{ paddingRight: 4 }}>
          <div className="studio-brand">
            <div className="studio-brand-mark" aria-hidden="true">
              <Clapperboard size={18} />
            </div>
            <div>
              <div className="studio-brand-title">Agent Diaries</div>
              <div className="studio-brand-sub">Studio</div>
            </div>
          </div>
          {drawerOpen && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={close}
              aria-label="Close navigation menu"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <nav className="studio-nav">
          <NavLink to="/" end className="nav-item" onClick={close}>
            <LayoutGrid size={16} /> Dashboard
          </NavLink>
          <NavLink to="/toolkit" className="nav-item" onClick={close}>
            <Sparkles size={16} /> Creator Toolkit
          </NavLink>

          <div className="nav-section-label">Production</div>
          <NavLink to="/studio" className="nav-item" onClick={close}>
            <Video size={16} /> Studio
          </NavLink>
          <NavLink to="/story" className="nav-item" onClick={close}>
            <BookOpen size={16} /> Story Builder
          </NavLink>
          <NavLink to="/characters" className="nav-item" onClick={close}>
            <Users size={16} /> Characters
          </NavLink>
          <NavLink to="/styles" className="nav-item" onClick={close}>
            <Palette size={16} /> Visual Styles
          </NavLink>
          <NavLink to="/editor" className="nav-item" onClick={close}>
            <Film size={16} /> Editor
          </NavLink>

          <div className="nav-section-label">Library &amp; System</div>
          <NavLink to="/library" className="nav-item" onClick={close}>
            <FolderOpen size={16} /> Asset Library
          </NavLink>
          <NavLink to="/history" className="nav-item" onClick={close}>
            <History size={16} /> History
          </NavLink>
          <NavLink to="/settings" className="nav-item" onClick={close}>
            <Settings size={16} /> Settings
          </NavLink>
        </nav>

        <div className="rail-footer">
          <div className="provider-card">
            <div className="provider-row">
              <span>Execution Mode</span>
              <span style={{ color: 'var(--accent-soft)' }}>
                <span className="status-dot mock" />
                Mock / Local
              </span>
            </div>
            <div className="text-sm mt-1" style={{ fontWeight: 500 }}>
              Free-First · No Paid API
            </div>
            <div className="text-xs text-muted mono mt-1">FFmpeg ready · Local mode</div>
          </div>

          <div className="row-between" style={{ gap: 4 }}>
            <button
              type="button"
              className="user-chip"
              onClick={() => {
                close();
                navigate('/settings');
              }}
              style={{ flex: 1, minWidth: 0 }}
            >
              <div className="avatar-circle">{initials || 'CR'}</div>
              <div style={{ minWidth: 0 }}>
                <div className="text-sm truncate" style={{ fontWeight: 600 }}>
                  {user.displayName}
                </div>
                <div className="text-xs text-muted truncate">Free Creator Account</div>
              </div>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleLogout}
              title="Log out"
              aria-label="Log out"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      <div className="studio-main">
        <header className="mobile-topbar">
          <div className="row">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
            <div className="row" style={{ gap: 8 }}>
              <div className="studio-brand-mark" style={{ width: 28, height: 28 }}>
                <Clapperboard size={15} />
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>
                Agent Diaries
              </span>
            </div>
          </div>
          <span className="badge badge-violet">Free · Local</span>
        </header>

        <main style={{ flex: 1 }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
