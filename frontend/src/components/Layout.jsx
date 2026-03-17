import { useNavigate, Link, useLocation } from 'react-router-dom';

// ─────────────────────────────────────────────────────────────────────────────
// Layout — sidebar + top bar wrapper for all authenticated pages
// This is a basic working version. Will be enhanced in later features.
// ─────────────────────────────────────────────────────────────────────────────
export default function Layout({ children }) {
  const navigate   = useNavigate();
  const location   = useLocation();
  const user       = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin    = user.role === 'admin';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  // Navigation links depending on role
  const studentLinks = [
    { to: '/dashboard', label: '🏠 Dashboard' },
    { to: '/courses',   label: '📚 Courses'   },
    { to: '/schedule',  label: '📅 Schedule'  },
    { to: '/quiz',      label: '🧠 Quiz'      },
  ];

  const adminLinks = [
    { to: '/admin',         label: '📊 Dashboard'  },
    { to: '/admin/users',   label: '👥 Users'       },
    { to: '/admin/content', label: '📋 Content'     },
  ];

  const links = isAdmin ? adminLinks : studentLinks;

  return (
    <div style={styles.wrapper}>
      {/* ── Sidebar ── */}
      <aside style={styles.sidebar}>
        {/* Brand */}
        <div style={styles.brand}>
          <span style={{ fontSize: '22px' }}>📚</span>
          <span style={styles.brandText}>StudyMate</span>
        </div>

        {/* Role badge */}
        <div style={styles.roleBadge}>
          {isAdmin ? '🔐 Admin' : '🎓 Student'}
        </div>

        {/* Nav links */}
        <nav style={styles.nav}>
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              style={{
                ...styles.navLink,
                ...(location.pathname === link.to ? styles.navLinkActive : {}),
              }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* User info + logout at the bottom */}
        <div style={styles.userSection}>
          <p style={styles.userName}>{user.name || 'User'}</p>
          <p style={styles.userEmail}>{user.email || ''}</p>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main style={styles.main}>
        {children}
      </main>
    </div>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = {
  wrapper: {
    display: 'flex',
    minHeight: '100vh',
    background: '#0f172a',
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  sidebar: {
    width: '220px',
    minHeight: '100vh',
    background: 'rgba(255,255,255,0.04)',
    borderRight: '1px solid rgba(255,255,255,0.08)',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 16px',
    position: 'sticky',
    top: 0,
    flexShrink: 0,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '12px',
  },
  brandText: {
    color: '#e2e8f0',
    fontSize: '18px',
    fontWeight: '700',
    letterSpacing: '-0.3px',
  },
  roleBadge: {
    background: 'rgba(99,102,241,0.2)',
    border: '1px solid rgba(99,102,241,0.3)',
    borderRadius: '8px',
    padding: '5px 10px',
    color: '#a5b4fc',
    fontSize: '12px',
    fontWeight: '500',
    marginBottom: '24px',
    textAlign: 'center',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    flex: 1,
  },
  navLink: {
    padding: '10px 12px',
    borderRadius: '10px',
    color: 'rgba(255,255,255,0.55)',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.15s',
  },
  navLinkActive: {
    background: 'rgba(99,102,241,0.2)',
    color: '#a5b4fc',
  },
  userSection: {
    borderTop: '1px solid rgba(255,255,255,0.08)',
    paddingTop: '16px',
    marginTop: '16px',
  },
  userName: {
    color: '#e2e8f0',
    fontSize: '13px',
    fontWeight: '600',
    marginBottom: '2px',
  },
  userEmail: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: '11px',
    marginBottom: '12px',
    wordBreak: 'break-all',
  },
  logoutBtn: {
    width: '100%',
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.25)',
    borderRadius: '8px',
    padding: '8px',
    color: '#fca5a5',
    fontSize: '13px',
    cursor: 'pointer',
    transition: 'background 0.15s',
  },
  main: {
    flex: 1,
    padding: '32px',
    color: '#e2e8f0',
    overflowY: 'auto',
  },
};
