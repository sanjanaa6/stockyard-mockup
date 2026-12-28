import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Box,
  Map,
  KeyRound,
  ArrowLeftRight,
  BarChart3,
  Users,
  Settings,
  PanelLeft,
  Bell,
  ChevronDown,
  LogOut,
  UserCircle,
  ShieldCheck,
} from 'lucide-react';
import { useAppState } from '../App.jsx';
import { BRANCHES, AUDIT_LOGS } from '../data/mockData.js';

const PAGE_META = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Overview of your stockyard operations',
    showBranch: true,
    showTimeframe: true,
  },
  '/inventory': {
    title: 'Inventory Management',
    subtitle: 'Manage and monitor all stockyard vehicles',
    showBranch: true,
    showTimeframe: true,
  },
  '/yard-map': {
    title: 'Yard Map',
    subtitle: 'Lane-level layout — vehicles organised by model per lane',
    showBranch: true,
    showTimeframe: false,
  },
  '/movements': {
    title: 'Movement Tracking',
    subtitle: 'Bay moves and yard transfers with driver, user, and time history',
    showBranch: true,
    showTimeframe: true,
  },
  '/key-management': {
    title: 'Key Management',
    subtitle: 'Track key custody and handovers',
    showBranch: true,
    showTimeframe: false,
  },
  '/analytics': {
    title: 'Analytics',
    subtitle: 'Operational insights and trends',
    showBranch: true,
    showTimeframe: true,
  },
  '/users-roles': {
    title: 'Users & Roles',
    subtitle: 'Manage team access and permissions',
    showBranch: false,
    showTimeframe: false,
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Configure yard structure, key SOP, and system preferences',
    showBranch: false,
    showTimeframe: false,
  },
};

function YardOpsLogo() {
  return (
    <div className="brand-logo-box" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
        <path
          d="M14 2.5C9.2 2.5 5.4 6.2 5.4 10.9C5.4 16.9 14 24.4 14 24.4C14 24.4 22.6 16.9 22.6 10.9C22.6 6.2 18.8 2.5 14 2.5Z"
          stroke="#111827"
          strokeWidth="2.4"
          fill="#ffffff"
        />
        <text
          x="14"
          y="14.2"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="800"
          fill="#dc2626"
          fontFamily="Segoe UI, sans-serif"
        >
          Y
        </text>
        <path
          d="M5.5 25.5H22.5"
          stroke="#111827"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export default function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { selectedBranch, setSelectedBranch, selectedTimeframe, setSelectedTimeframe, showToast } =
    useAppState();
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const isVehicleDetail = /^\/inventory\/[^/]+/.test(location.pathname);
  const meta = PAGE_META[location.pathname] || PAGE_META['/'];

  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-brand">
          <NavLink to="/" className="sidebar-brand-left">
            <YardOpsLogo />
            {!collapsed && <span className="brand-title">YardOps</span>}
          </NavLink>
          {!collapsed && (
            <button
              className="sidebar-collapse-btn"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeft size={16} strokeWidth={1.75} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {collapsed && (
            <button
              className="sidebar-collapse-btn"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              style={{ margin: '0 auto 10px' }}
            >
              <PanelLeft size={16} strokeWidth={1.75} />
            </button>
          )}

          {!collapsed && <div className="sidebar-section-label first">OPERATIONS</div>}

          <NavLink to="/" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Home size={17} strokeWidth={1.9} />
            {!collapsed && <span>Dashboard</span>}
          </NavLink>

          <NavLink to="/inventory" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Box size={17} strokeWidth={1.9} />
            {!collapsed && <span>Inventory</span>}
          </NavLink>

          <NavLink to="/yard-map" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Map size={17} strokeWidth={1.9} />
            {!collapsed && <span>Yard Map</span>}
          </NavLink>

          <NavLink to="/movements" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <ArrowLeftRight size={17} strokeWidth={1.9} />
            {!collapsed && <span>Movements</span>}
          </NavLink>

          <NavLink to="/key-management" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <KeyRound size={17} strokeWidth={1.9} />
            {!collapsed && <span>Key Management</span>}
          </NavLink>

          <NavLink to="/analytics" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <BarChart3 size={17} strokeWidth={1.9} />
            {!collapsed && <span>Analytics</span>}
          </NavLink>

          {!collapsed && <div className="sidebar-section-label admin">ADMINISTRATION</div>}

          <NavLink to="/users-roles" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Users size={17} strokeWidth={1.9} />
            {!collapsed && <span>Users &amp; Roles</span>}
          </NavLink>

          <NavLink to="/settings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Settings size={17} strokeWidth={1.9} />
            {!collapsed && <span>Settings</span>}
          </NavLink>
        </nav>
      </aside>

      <div className={`main-wrapper ${collapsed ? 'sidebar-collapsed' : ''}`}>
        {!isVehicleDetail && <header className="topbar">
          <div className="topbar-title-group">
            <h1 className="topbar-title">{meta.title}</h1>
            <p className="topbar-subtitle">{meta.subtitle}</p>
          </div>

          <div className="topbar-controls">
            {meta.showBranch && (
              <>
                <span className="branch-label">Branch</span>
                <div className="select-pill-wrap">
                  <select
                    aria-label="Branch"
                    className="select-pill"
                    value={selectedBranch}
                    onChange={(e) => {
                      setSelectedBranch(e.target.value);
                      showToast(`Filtered by ${e.target.value}`);
                    }}
                  >
                    {BRANCHES.map((b) => (
                      <option key={b.id} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="select-pill-chevron" />
                </div>
              </>
            )}

            {meta.showTimeframe && (
              <div className="select-pill-wrap">
                <select
                  aria-label="Timeframe"
                  className="select-pill"
                  value={selectedTimeframe}
                  onChange={(e) => setSelectedTimeframe(e.target.value)}
                >
                  <option value="All time">All time</option>
                  <option value="Today">Today</option>
                  <option value="Last 7 days">Last 7 days</option>
                  <option value="Last 30 days">Last 30 days</option>
                  <option value="This quarter">This quarter</option>
                </select>
                <ChevronDown size={14} className="select-pill-chevron" />
              </div>
            )}

            <div className="popover-anchor" ref={notifRef}>
              <button
                className="notif-btn"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
              >
                <Bell size={19} strokeWidth={1.8} />
                <span className="notif-badge">99+</span>
              </button>
              {notifOpen && (
                <div className="dropdown-menu" style={{ width: 300 }}>
                  <div style={{ padding: '6px 12px 8px', fontWeight: 700, fontSize: 13 }}>
                    Recent Notifications (99+)
                  </div>
                  <div className="dropdown-divider" />
                  {AUDIT_LOGS.slice(0, 4).map((log) => (
                    <div
                      key={log.id}
                      style={{
                        padding: '8px 12px',
                        borderRadius: 8,
                        fontSize: 12,
                        borderBottom: '1px solid #f1f5f9',
                      }}
                    >
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{log.action}</div>
                      <div style={{ color: '#64748b', marginTop: 2 }}>{log.detail}</div>
                      <div style={{ color: '#94a3b8', fontSize: 11, marginTop: 2 }}>{log.time}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="popover-anchor" ref={profileRef}>
              <button
                className="profile-pill"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
              >
                <span className="profile-avatar">TA</span>
                <span className="profile-info">
                  <span className="profile-name">Test Admin (Web)</span>
                  <span className="profile-role">Super Admin</span>
                </span>
                <ChevronDown size={14} className="profile-chevron" />
              </button>
              {profileOpen && (
                <div className="dropdown-menu">
                  <button
                    className="dropdown-item"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/users-roles');
                    }}
                  >
                    <UserCircle size={15} /> Profile &amp; Access
                  </button>
                  <button
                    className="dropdown-item"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/settings');
                    }}
                  >
                    <ShieldCheck size={15} /> System Settings
                  </button>
                  <div className="dropdown-divider" />
                  <button
                    className="dropdown-item"
                    style={{ color: '#dc2626' }}
                    onClick={() => {
                      setProfileOpen(false);
                      showToast('Signed out of mockup session');
                    }}
                  >
                    <LogOut size={15} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>}

        <main className={isVehicleDetail ? 'vehicle-detail-shell' : 'page-content'}>{children}</main>
      </div>
    </div>
  );
}
