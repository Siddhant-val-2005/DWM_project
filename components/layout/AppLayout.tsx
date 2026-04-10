import React from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const navItems = [
  { to: '/dashboard',   label: 'Dashboard',   icon: '⊞', roles: ['student','teacher','admin'] },
  { to: '/courses',     label: 'Courses',     icon: '📚', roles: ['student','teacher','admin'] },
  { to: '/assignments', label: 'Assignments', icon: '📝', roles: ['student','teacher','admin'] },
  { to: '/analytics',   label: 'Analytics',   icon: '📊', roles: ['student','teacher','admin'] },
  { to: '/tools',       label: 'Tools & Media', icon: '🎨', roles: ['student','teacher','admin'] },
  { to: '/profile',     label: 'Profile',     icon: '👤', roles: ['student','teacher','admin'] },
];

const pageTitles: Record<string, string> = {
  '/dashboard':   'Dashboard',
  '/courses':     'Courses',
  '/assignments': 'Assignments',
  '/analytics':   'Analytics',
  '/tools':       'Tools & Media',
  '/profile':     'My Profile',
};

const AppLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const initials = user
    ? `${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`.toUpperCase()
    : '?';

  const pageTitle = Object.entries(pageTitles).find(([path]) =>
    location.pathname.startsWith(path)
  )?.[1] || 'University Platform';

  return (
    <div className="app-shell">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark">UniLearn</div>
          <div className="logo-sub">Academic Portal</div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {navItems
            .filter(item => item.roles.includes(user?.role || ''))
            .map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
        </nav>

        <div className="sidebar-user">
          <div className="user-avatar">
            {user?.avatarUrl
              ? <img src={user.avatarUrl} alt={initials} />
              : initials}
          </div>
          <div className="user-info" style={{ flex: 1, minWidth: 0 }}>
            <div className="user-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.first_name} {user?.last_name}
            </div>
            <div className="user-role">{user?.role}</div>
          </div>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: 18 }}
            title="Logout"
          >↩</button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="main-content">
        <header className="topbar">
          <span className="topbar-title">{pageTitle}</span>
          <div className="topbar-right">
            <span className="badge badge-navy" style={{ textTransform: 'capitalize' }}>
              {user?.role}
            </span>
            {user?.department && (
              <span className="text-sm text-muted">{user.department}</span>
            )}
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
