import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { UserPlus, Search, ChevronDown, MoreHorizontal, Building2 } from 'lucide-react';
import Modal from '../components/Modal.jsx';
import { useAppState } from '../App.jsx';
import { DRIVERS_DATA, BRANCHES } from '../data/mockData.js';

export default function UsersRoles() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { users, setUsers, showToast } = useAppState();
  const tab = searchParams.get('tab') === 'drivers' ? 'drivers' : 'users';
  const [query, setQuery] = useState('');
  const roleFilter = searchParams.get('role') || 'All Roles';
  const branchFilter = searchParams.get('branch') || 'All Branches';
  const [onboardOpen, setOnboardOpen] = useState(false);

  const updateParam = (key, val, fallback) => {
    const next = new URLSearchParams(searchParams);
    if (!val || val === fallback) next.delete(key);
    else next.set(key, val);
    setSearchParams(next, { replace: true });
  };

  const setTab = (nextTab) => updateParam('tab', nextTab, 'users');
  const setRoleFilter = (nextRole) => updateParam('role', nextRole, 'All Roles');
  const setBranchFilter = (nextBranch) => updateParam('branch', nextBranch, 'All Branches');
  const [form, setForm] = useState({ name: '', role: 'Branch Security', branch: 'BOMMANAHALLI', phone: '' });

  const list = tab === 'users' ? users : DRIVERS_DATA;

  const filtered = useMemo(() => {
    return list.filter((u) => {
      if (roleFilter !== 'All Roles' && u.role !== roleFilter) return false;
      if (branchFilter !== 'All Branches' && !u.location.toLowerCase().includes(branchFilter.toLowerCase())) {
        return false;
      }
      if (query.trim()) {
        const q = query.toLowerCase();
        return u.name.toLowerCase().includes(q) || (u.phone || '').includes(q);
      }
      return true;
    });
  }, [list, roleFilter, branchFilter, query]);

  const roleBadgeClass = (role) => {
    if (role === 'Super Admin') return 'role-super-admin';
    if (role === 'Branch Admin') return 'role-branch-admin';
    return 'role-branch-security';
  };

  const handleOnboard = () => {
    if (!form.name.trim()) return;
    const parts = form.name.trim().split(/\s+/);
    const initials = parts.length > 1 ? `${parts[0][0]}${parts[1][0]}`.toUpperCase() : parts[0][0].toUpperCase();
    const colors = ['#2563eb', '#9333ea', '#16a34a', '#ea580c', '#ec4899', '#0f766e'];
    setUsers((prev) => [
      {
        id: Date.now(),
        initials,
        bg: colors[prev.length % colors.length],
        name: form.name.trim(),
        role: form.role,
        branch: form.branch,
        location: form.branch === 'All Branches' ? 'All Branches' : `${form.branch} · All yards`,
        phone: form.phone,
      },
      ...prev,
    ]);
    setOnboardOpen(false);
    setForm({ name: '', role: 'Branch Security', branch: 'BOMMANAHALLI', phone: '' });
    showToast('User onboarded successfully');
  };

  return (
    <>
      <div className="users-top-row">
        <div className="segmented-tabs" role="tablist">
          <button
            role="tab"
            aria-selected={tab === 'users'}
            className={`segmented-tab ${tab === 'users' ? 'active' : ''}`}
            onClick={() => setTab('users')}
          >
            Users
          </button>
          <button
            role="tab"
            aria-selected={tab === 'drivers'}
            className={`segmented-tab ${tab === 'drivers' ? 'active' : ''}`}
            onClick={() => setTab('drivers')}
          >
            Drivers
          </button>
        </div>

        <button className="btn btn-danger" onClick={() => setOnboardOpen(true)}>
          <UserPlus size={15} /> Onboard User
        </button>
      </div>

      <div className="users-filter-row">
        <div className="search-box users-filter-search" style={{ flex: 'none' }}>
          <Search size={15} className="search-box-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search users by name or mobile..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="filter-select-wrap">
          <select
            className="filter-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter by role"
          >
            <option>All Roles</option>
            <option>Super Admin</option>
            <option>Branch Admin</option>
            <option>Branch Security</option>
          </select>
          <ChevronDown size={14} className="select-pill-chevron" />
        </div>

        <div className="filter-select-wrap">
          <select
            className="filter-select"
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            aria-label="Filter by branch"
          >
            {BRANCHES.map((b) => (
              <option key={b.id} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>
          <ChevronDown size={14} className="select-pill-chevron" />
        </div>
      </div>

      <section className="users-grid-3">
        {filtered.map((user) => (
          <div key={user.id} className="user-card">
            <div className="user-card-top">
              <div className="user-avatar" style={{ background: user.bg }}>
                {user.initials}
              </div>
              <div className="user-info">
                <div className="user-name">{user.name}</div>
                <span className={`role-badge ${roleBadgeClass(user.role)}`}>{user.role}</span>
              </div>
              <button
                className="user-more-btn"
                onClick={() => showToast(`Options for ${user.name}`)}
                aria-label={`More options for ${user.name}`}
              >
                <MoreHorizontal size={17} />
              </button>
            </div>
            <div className="user-branch-row">
              <Building2 size={13} color="#94a3b8" />
              <span>{user.location}</span>
            </div>
          </div>
        ))}
      </section>

      <Modal
        open={onboardOpen}
        title="Onboard User"
        onClose={() => setOnboardOpen(false)}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setOnboardOpen(false)}>
              Cancel
            </button>
            <button className="btn btn-danger" onClick={handleOnboard}>
              Create User
            </button>
          </>
        }
      >
        <div className="form-field">
          <label>Full Name</label>
          <input
            type="text"
            placeholder="e.g. Karthik Nair"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="form-field">
          <label>Mobile Number</label>
          <input
            type="text"
            placeholder="e.g. 9845011299"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-field">
            <label>Role</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option>Branch Security</option>
              <option>Branch Admin</option>
              <option>Super Admin</option>
            </select>
          </div>
          <div className="form-field">
            <label>Branch</label>
            <select
              value={form.branch}
              onChange={(e) => setForm({ ...form, branch: e.target.value })}
            >
              {BRANCHES.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Modal>
    </>
  );
}
