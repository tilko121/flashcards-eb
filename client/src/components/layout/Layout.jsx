import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store.js';
import { useThemeStore } from '../../store/theme.store.js';
import './Layout.css';

export function Layout() {
  const { user, logout, hasRole } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  function closeNav() {
    setSidebarOpen(false);
  }

  return (
    <div className="layout">
      <div className="mobile-header">
        <button className="hamburger" onClick={() => setSidebarOpen(o => !o)} aria-label="Toggle menu">
          ☰
        </button>
        <span className="brand-name">Kartice</span>
        <div className="user-avatar">{user?.username?.[0]?.toUpperCase()}</div>
      </div>

      {sidebarOpen && <div className="sidebar-overlay" onClick={closeNav} />}

      <aside className={`sidebar${sidebarOpen ? ' is-open' : ''}`}>
        <div className="sidebar-brand">
          <span className="brand-icon">🃏</span>
          <span className="brand-name">Kartice</span>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={closeNav}>
            Dashboard
          </NavLink>
          <NavLink to="/progress" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={closeNav}>
            Progress
          </NavLink>
          <NavLink to="/account" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={closeNav}>
            Account
          </NavLink>
          {hasRole('admin') && (
            <NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={closeNav}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user?.username?.[0]?.toUpperCase()}</div>
            <div>
              <div className="user-name">{user?.username}</div>
              <div className={`role-badge role-${user?.role}`}>{user?.role}</div>
            </div>
          </div>
          <div className="sidebar-footer-row">
            <button className="btn-theme" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? '☀ Light' : '☾ Dark'}
            </button>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
