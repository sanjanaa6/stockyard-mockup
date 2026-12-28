import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  KeyRound,
  LayoutGrid,
  Clock,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  Search,
  Filter,
  Download,
} from 'lucide-react';
import { KEY_RECORDS } from '../data/mockData.js';
import { useAppState } from '../App.jsx';

const KEY_KPIS = [
  { label: 'TOTAL KEYS', value: '1,053', valueColor: '#0f172a', sub: 'In system', iconBg: '#ede9fe', iconColor: '#7c3aed', Icon: KeyRound },
  { label: 'IN BOARD', value: '692', valueColor: '#10b981', sub: 'Available', iconBg: '#dcfce7', iconColor: '#10b981', Icon: LayoutGrid },
  { label: 'PENDING', value: '352', valueColor: '#f59e0b', sub: 'Not received', iconBg: '#fef3c7', iconColor: '#f59e0b', Icon: Clock },
  { label: 'ASSIGNED', value: '9', valueColor: '#2563eb', sub: 'Checked out', iconBg: '#dbeafe', iconColor: '#2563eb', Icon: UserCheck },
  { label: 'MISSING', value: '0', valueColor: '#dc2626', sub: 'Overdue return', iconBg: '#fee2e2', iconColor: '#dc2626', Icon: AlertTriangle },
  { label: 'DELIVERED TO CUSTOMER', value: '1,241', valueColor: '#0f172a', sub: 'Gone with the car', iconBg: '#ede9fe', iconColor: '#7c3aed', Icon: CheckCircle2, multiline: true },
];

export default function KeyManagement() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useAppState();
  const [query, setQuery] = useState('');
  const statusFilter = searchParams.get('status') || 'All';
  const [showFilters, setShowFilters] = useState(() => Boolean(searchParams.get('status')));

  const setStatusFilter = (nextStatus) => {
    const next = new URLSearchParams(searchParams);
    if (nextStatus === 'All') next.delete('status');
    else next.set('status', nextStatus);
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    let rows = KEY_RECORDS;
    if (statusFilter !== 'All') {
      rows = rows.filter((r) => r.keyStatus === statusFilter);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      rows = rows.filter(
        (r) =>
          r.chassis.toLowerCase().includes(q) ||
          r.model.toLowerCase().includes(q) ||
          r.keyNo.toLowerCase().includes(q)
      );
    }
    return rows;
  }, [query, statusFilter]);

  const badgeClass = (st) => {
    if (st === 'Pending') return 'status-pending';
    if (st === 'In Board') return 'status-in-board';
    if (st === 'Assigned') return 'status-assigned';
    return 'status-missing';
  };

  return (
    <>
      <section className="kpi-grid-6" aria-label="Key Management KPIs">
        {KEY_KPIS.map((k) => {
          const Icon = k.Icon;
          return (
            <div key={k.label} className="kpi-card-compact">
              <div className="kpi-compact-header">
                <div
                  className="kpi-mini-icon"
                  style={{ background: k.iconBg, color: k.iconColor }}
                >
                  <Icon size={13} strokeWidth={2.2} />
                </div>
                <span className={`kpi-compact-label ${k.multiline ? 'multiline' : ''}`}>
                  {k.label}
                </span>
              </div>
              <div className="kpi-compact-value tabular-nums" style={{ color: k.valueColor }}>
                {k.value}
              </div>
              <div className="kpi-compact-sub">{k.sub}</div>
            </div>
          );
        })}
      </section>

      <section className="toolbar-row">
        <div className="search-box" style={{ maxWidth: 620 }}>
          <Search size={15} className="search-box-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search by chassis, model, key no..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button
          className="btn btn-outline"
          onClick={() => setShowFilters((s) => !s)}
          style={showFilters ? { borderColor: '#dc2626', color: '#dc2626' } : undefined}
        >
          <Filter size={14} /> Filters
        </button>
        <button
          className="btn btn-outline"
          onClick={() => showToast(`Exported ${filtered.length} key records to CSV`)}
        >
          <Download size={14} /> Export
        </button>
      </section>

      {showFilters && (
        <div
          className="card"
          style={{
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginTop: -6,
          }}
        >
          <span style={{ fontSize: 12.5, fontWeight: 600, color: '#475569' }}>Key Status:</span>
          {['All', 'Pending', 'In Board', 'Assigned'].map((st) => (
            <button
              key={st}
              className="btn-edit-sm"
              style={
                statusFilter === st
                  ? { background: '#fef2f2', borderColor: '#dc2626', color: '#dc2626' }
                  : undefined
              }
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>
      )}

      <section className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>CHASSIS NO.</th>
                <th>MODEL</th>
                <th>KEY NO.</th>
                <th>KEY COLOR</th>
                <th>SLOT</th>
                <th>KEY STATUS</th>
                <th>CAR STATUS</th>
                <th>YARD</th>
                <th>LANE</th>
                <th>DRIVER &amp; PHONE NO.</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.chassis}>
                  <td className="chassis-cell">{row.chassis}</td>
                  <td className="model-cell">{row.model}</td>
                  <td className="tabular-nums">{row.keyNo}</td>
                  <td>
                    {row.keyColorDot ? (
                      <span className="color-dot-cell" style={{ whiteSpace: 'nowrap' }}>
                        <span
                          className="color-dot"
                          style={{ background: row.keyColorDot }}
                        />
                        <span>{row.keyColor}</span>
                      </span>
                    ) : (
                      <span style={{ color: '#94a3b8' }}>Unassigned</span>
                    )}
                  </td>
                  <td style={{ color: row.slot === '—' ? '#64748b' : '#0f172a', fontWeight: row.slot === '—' ? 400 : 600 }}>
                    {row.slot}
                  </td>
                  <td>
                    <span className={`status-pill ${badgeClass(row.keyStatus)}`}>
                      {row.keyStatus}
                    </span>
                  </td>
                  <td>
                    <span className="status-pill status-in-yard">{row.carStatus}</span>
                  </td>
                  <td>{row.yard}</td>
                  <td>{row.lane}</td>
                  <td style={{ color: '#475569' }}>{row.driver}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', padding: 32, color: '#64748b' }}>
                    No key records match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
