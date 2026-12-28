import React, { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight,
  MapPin,
  Truck,
  Clock,
  Search,
  List,
  GitCommitHorizontal,
  Plus,
  ArrowRight,
  User,
  Phone,
} from 'lucide-react';
import LogMovementModal from '../components/LogMovementModal.jsx';
import { useAppState } from '../App.jsx';

const MOVE_FILTER_TABS = ['All', 'Bay Move', 'Yard Transfer', 'Branch Transfer', 'Check-in'];

function moveBadgeClass(moveType) {
  if (moveType === 'Bay Move') return 'mv-badge-bay';
  if (moveType === 'Yard Transfer') return 'mv-badge-yard';
  if (moveType === 'Branch Transfer') return 'mv-badge-branch';
  return 'mv-badge-checkin';
}

export default function Movements() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { movements, selectedBranch } = useAppState();
  const [query, setQuery] = useState('');

  const urlType = searchParams.get('type');
  const typeFilter = MOVE_FILTER_TABS.includes(urlType) ? urlType : 'All';
  const viewMode = searchParams.get('view') === 'timeline' ? 'timeline' : 'table';

  const setTypeFilter = (nextType) => {
    const next = new URLSearchParams(searchParams);
    if (nextType === 'All') next.delete('type');
    else next.set('type', nextType);
    setSearchParams(next, { replace: true });
  };

  const setViewMode = (nextView) => {
    const next = new URLSearchParams(searchParams);
    if (nextView === 'table') next.delete('view');
    else next.set('view', nextView);
    setSearchParams(next, { replace: true });
  };

  const [modalOpen, setModalOpen] = useState(false);

  const branchScoped = useMemo(() => {
    if (selectedBranch === 'All Branches') return movements;
    const b = selectedBranch.toLowerCase();
    return movements.filter(
      (m) =>
        (m.fromBranch || '').toLowerCase() === b ||
        (m.toBranch || '').toLowerCase() === b
    );
  }, [movements, selectedBranch]);

  const stats = useMemo(() => {
    return {
      total: branchScoped.length,
      bay: branchScoped.filter((m) => m.moveType === 'Bay Move').length,
      yard: branchScoped.filter((m) => m.moveType === 'Yard Transfer').length,
      branch: branchScoped.filter((m) => m.moveType === 'Branch Transfer').length,
    };
  }, [branchScoped]);

  const filtered = useMemo(() => {
    let rows = branchScoped;
    if (typeFilter !== 'All') {
      rows = rows.filter((m) => m.moveType === typeFilter);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      rows = rows.filter(
        (m) =>
          m.chassis.toLowerCase().includes(q) ||
          m.model.toLowerCase().includes(q) ||
          m.driverName.toLowerCase().includes(q) ||
          m.user.toLowerCase().includes(q) ||
          m.fromYard.toLowerCase().includes(q) ||
          m.toYard.toLowerCase().includes(q) ||
          (m.toBay || '').toLowerCase().includes(q) ||
          (m.note || '').toLowerCase().includes(q)
      );
    }
    return rows;
  }, [branchScoped, typeFilter, query]);

  return (
    <>
      <section className="kpi-grid-4" aria-label="Movement Tracking KPIs">
        <div className="kpi-card-yard">
          <div className="kpi-card-yard-header">
            <div className="kpi-mini-icon" style={{ background: '#fee2e2', color: '#dc2626' }}>
              <ArrowLeftRight size={13} strokeWidth={2.2} />
            </div>
            <span className="kpi-compact-label" style={{ marginTop: 0 }}>
              TOTAL MOVEMENTS
            </span>
          </div>
          <div className="kpi-card-yard-value tabular-nums">{stats.total}</div>
        </div>

        <div className="kpi-card-yard">
          <div className="kpi-card-yard-header">
            <div className="kpi-mini-icon" style={{ background: '#dbeafe', color: '#2563eb' }}>
              <MapPin size={13} strokeWidth={2.2} />
            </div>
            <span className="kpi-compact-label" style={{ marginTop: 0 }}>
              BAY MOVES
            </span>
          </div>
          <div className="kpi-card-yard-value tabular-nums" style={{ color: '#2563eb' }}>
            {stats.bay}
          </div>
        </div>

        <div className="kpi-card-yard">
          <div className="kpi-card-yard-header">
            <div className="kpi-mini-icon" style={{ background: '#fef3c7', color: '#f59e0b' }}>
              <Truck size={13} strokeWidth={2.2} />
            </div>
            <span className="kpi-compact-label" style={{ marginTop: 0 }}>
              YARD TRANSFERS
            </span>
          </div>
          <div className="kpi-card-yard-value tabular-nums" style={{ color: '#d97706' }}>
            {stats.yard}
          </div>
        </div>

        <div className="kpi-card-yard">
          <div className="kpi-card-yard-header">
            <div className="kpi-mini-icon" style={{ background: '#f3e8ff', color: '#7c3aed' }}>
              <Clock size={13} strokeWidth={2.2} />
            </div>
            <span className="kpi-compact-label" style={{ marginTop: 0 }}>
              BRANCH TRANSFERS
            </span>
          </div>
          <div className="kpi-card-yard-value tabular-nums" style={{ color: '#7c3aed' }}>
            {stats.branch}
          </div>
        </div>
      </section>

      <div className="inv-seg-row">
        <div className="segmented-tabs inv-seg-tabs" role="tablist">
          {MOVE_FILTER_TABS.map((tab) => {
            const active = typeFilter === tab;
            return (
              <button
                key={tab}
                role="tab"
                aria-selected={active}
                className={`segmented-tab inv-seg-tab ${active ? 'active' : ''}`}
                onClick={() => setTypeFilter(tab)}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="segmented-tabs" style={{ padding: 2, borderRadius: 8 }}>
          <button
            type="button"
            className={`segmented-tab view-toggle-tab ${viewMode === 'table' ? 'active' : ''}`}
            onClick={() => setViewMode('table')}
          >
            <List size={13} /> Table
          </button>
          <button
            type="button"
            className={`segmented-tab view-toggle-tab ${viewMode === 'timeline' ? 'active' : ''}`}
            onClick={() => setViewMode('timeline')}
          >
            <GitCommitHorizontal size={13} /> Timeline
          </button>
        </div>
      </div>

      <section className="toolbar-row">
        <div className="search-box">
          <Search size={15} className="search-box-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search chassis, model, driver, bay, user, or note..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button className="btn btn-danger" onClick={() => setModalOpen(true)}>
          <Plus size={14} /> Log Movement
        </button>
      </section>

      {viewMode === 'table' ? (
        <section className="table-card">
          <div className="table-scroll" style={{ maxHeight: 460 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>TIME</th>
                  <th>VEHICLE</th>
                  <th>MOVE TYPE</th>
                  <th>FROM (YARD · LANE · BAY)</th>
                  <th>TO (YARD · LANE · BAY)</th>
                  <th>DRIVER</th>
                  <th>USER</th>
                  <th>NOTES</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr
                    key={m.id}
                    onClick={() => navigate(`/inventory/${m.chassis}`)}
                    style={{ cursor: 'pointer' }}
                    title="Open vehicle detail & full history"
                  >
                    <td style={{ whiteSpace: 'nowrap', fontSize: 11.6, color: '#475569' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{m.time}</div>
                      <div style={{ fontSize: 10.5, color: '#94a3b8' }}>{m.id}</div>
                    </td>
                    <td>
                      <div className="model-cell">{m.model}</div>
                      <div className="chassis-cell" style={{ fontSize: 10.8, color: '#64748b' }}>
                        {m.chassis}
                      </div>
                    </td>
                    <td>
                      <span className={`status-pill ${moveBadgeClass(m.moveType)}`}>
                        {m.moveType}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#334155' }}>{m.fromYard}</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>
                        Lane {m.fromLane}
                        {m.fromBay && m.fromBay !== '—' ? ` · Bay ${m.fromBay}` : ''}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>{m.toYard}</div>
                      <div style={{ fontSize: 11, color: '#059669', fontWeight: 600 }}>
                        Lane {m.toLane}
                        {m.toBay && m.toBay !== '—' ? ` · Bay ${m.toBay}` : ''}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#0f172a', whiteSpace: 'nowrap' }}>
                        {m.driverName}
                      </div>
                      {m.driverPhone && m.driverPhone !== '—' && (
                        <div style={{ fontSize: 10.8, color: '#64748b' }} className="tabular-nums">
                          {m.driverPhone}
                        </div>
                      )}
                    </td>
                    <td style={{ whiteSpace: 'nowrap', fontWeight: 600, color: '#334155' }}>
                      {m.user}
                    </td>
                    <td style={{ color: '#475569', maxWidth: 210 }}>{m.note}</td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: 32, color: '#64748b' }}>
                      No movement records match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="card" style={{ padding: '20px 24px' }}>
          <div className="vd-timeline" style={{ gap: 22 }}>
            {filtered.map((m) => (
              <div
                key={m.id}
                className="vd-timeline-item mv-tl-card"
                onClick={() => navigate(`/inventory/${m.chassis}`)}
              >
                <span className="vd-timeline-dot" />
                <div className="mv-tl-top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className={`status-pill ${moveBadgeClass(m.moveType)}`}>
                      {m.moveType}
                    </span>
                    <strong style={{ fontSize: 13, color: '#0f172a' }}>{m.model}</strong>
                    <span style={{ fontSize: 11.2, color: '#64748b' }}>{m.chassis}</span>
                  </div>
                  <span style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>
                    {m.time}
                  </span>
                </div>

                <div className="mv-tl-route">
                  <span className="mv-loc-chip">
                    {m.fromYard} · Lane {m.fromLane}
                    {m.fromBay && m.fromBay !== '—' ? ` · ${m.fromBay}` : ''}
                  </span>
                  <ArrowRight size={13} color="#dc2626" />
                  <span className="mv-loc-chip dest">
                    {m.toYard} · Lane {m.toLane}
                    {m.toBay && m.toBay !== '—' ? ` · ${m.toBay}` : ''}
                  </span>
                </div>

                <div className="mv-tl-meta">
                  <span className="mv-meta-item">
                    <Phone size={12} color="#64748b" />
                    <strong>{m.driverName}</strong>
                    {m.driverPhone && m.driverPhone !== '—' ? ` (${m.driverPhone})` : ''}
                  </span>
                  <span className="mv-meta-item">
                    <User size={12} color="#64748b" />
                    Logged by <strong>{m.user}</strong>
                  </span>
                  {m.note && <span style={{ color: '#64748b' }}>· {m.note}</span>}
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div style={{ color: '#64748b', fontSize: 13 }}>No movement records found.</div>
            )}
          </div>
        </section>
      )}

      <LogMovementModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
