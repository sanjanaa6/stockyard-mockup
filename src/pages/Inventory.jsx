import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Car,
  Activity,
  Warehouse,
  Truck,
  ClipboardList,
  Clock,
  CheckCircle2,
  Search,
  Filter,
  Upload,
  Download,
  Plus,
} from 'lucide-react';
import Modal from '../components/Modal.jsx';
import { useAppState } from '../App.jsx';

const INVENTORY_KPIS = [
  { label: 'TOTAL', value: '1,053', valueColor: '#0f172a', iconBg: '#fee2e2', iconColor: '#dc2626', Icon: Car },
  { label: 'LIVE STOCK', value: '1,053', valueColor: '#2563eb', sub: 'In yard + in transit', iconBg: '#dbeafe', iconColor: '#2563eb', Icon: Activity },
  { label: 'IN YARD', value: '1,044', valueColor: '#16a34a', iconBg: '#dcfce7', iconColor: '#16a34a', Icon: Warehouse },
  { label: 'IN TRANSIT', value: '9', valueColor: '#f59e0b', iconBg: '#fef3c7', iconColor: '#f59e0b', Icon: Truck },
  { label: 'ORDERED', value: '0', valueColor: '#0f172a', iconBg: '#dbeafe', iconColor: '#2563eb', Icon: ClipboardList },
  { label: 'AGING', value: '41', valueColor: '#dc2626', sub: 'Past threshold', iconBg: '#fee2e2', iconColor: '#dc2626', Icon: Clock },
  { label: 'DELIVERED TO CUSTOMER', value: '1,241', valueColor: '#0f172a', sub: 'Left inventory', iconBg: '#ede9fe', iconColor: '#7c3aed', Icon: CheckCircle2, multiline: true },
];

export default function Inventory() {
  const navigate = useNavigate();
  const { vehicles, setVehicles, selectedBranch, showToast } = useAppState();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [sortCol, setSortCol] = useState(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({
    chassis: '',
    model: 'INNOVA HYCROSS',
    color: 'PLATINUM WHITE PEARL',
    branch: 'Hosur Road Stock Yard',
    yard: 'Yard 1',
    lane: 'A',
    keyNo: '',
    keyColor: 'BLUE',
    status: 'In Yard',
  });

  const handleSort = (col) => {
    if (sortCol === col) {
      setSortAsc(!sortAsc);
    } else {
      setSortCol(col);
      setSortAsc(true);
    }
  };

  const filtered = useMemo(() => {
    let rows = [...vehicles];
    if (selectedBranch !== 'All Branches') {
      rows = rows.filter((v) => v.branch.toLowerCase() === selectedBranch.toLowerCase());
    }
    if (statusFilter !== 'All') {
      rows = rows.filter((v) => v.status === statusFilter);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      rows = rows.filter(
        (v) =>
          v.chassis.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q) ||
          v.yard.toLowerCase().includes(q) ||
          v.lane.toLowerCase().includes(q) ||
          v.branch.toLowerCase().includes(q)
      );
    }
    if (sortCol) {
      rows.sort((a, b) => {
        const av = sortCol === 'aging' ? a.agingDays : String(a[sortCol] || '');
        const bv = sortCol === 'aging' ? b.agingDays : String(b[sortCol] || '');
        if (av < bv) return sortAsc ? -1 : 1;
        if (av > bv) return sortAsc ? 1 : -1;
        return 0;
      });
    }
    return rows;
  }, [vehicles, selectedBranch, statusFilter, query, sortCol, sortAsc]);

  const handleAddVehicle = (e) => {
    e.preventDefault();
    if (!form.chassis.trim()) {
      showToast('Please enter a Chassis No.');
      return;
    }
    const dotMap = { BLUE: '#2563eb', YELLOW: '#eab308', RED: '#dc2626', GREEN: '#16a34a', PINK: '#ec4899' };
    setVehicles((prev) => [
      {
        chassis: form.chassis.trim().toUpperCase(),
        model: form.model.toUpperCase(),
        color: form.color.toUpperCase(),
        colorDot: '#cbd5e1',
        branch: form.branch,
        yard: form.yard,
        lane: form.lane,
        keyNo: form.keyNo || String(Math.floor(80000 + Math.random() * 9999)),
        keyColor: form.keyColor,
        keyColorDot: dotMap[form.keyColor] || '#2563eb',
        status: form.status,
        aging: '0d',
        agingDays: 0,
      },
      ...prev,
    ]);
    setAddOpen(false);
    setForm((f) => ({ ...f, chassis: '', keyNo: '' }));
    showToast('Vehicle added to inventory');
  };

  return (
    <>
      <section className="kpi-grid-7" aria-label="Inventory KPIs">
        {INVENTORY_KPIS.map((k) => {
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
              {k.sub && <div className="kpi-compact-sub">{k.sub}</div>}
            </div>
          );
        })}
      </section>

      <section className="toolbar-row">
        <div className="search-box">
          <Search size={15} className="search-box-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search chassis, model, yard, lane..."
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
          className="btn btn-danger"
          onClick={() => showToast('Excel upload dialog ready')}
        >
          <Upload size={14} /> Upload Excel
        </button>
        <button
          className="btn btn-outline"
          onClick={() => showToast(`Exported ${filtered.length} vehicles to CSV`)}
        >
          <Download size={14} /> Export
        </button>
        <button className="btn btn-outline" onClick={() => setAddOpen(true)}>
          <Plus size={14} /> Add Vehicle
        </button>
      </section>

      {showFilters && (
        <div
          className="card"
          style={{
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginTop: -6,
          }}
        >
          <span style={{ fontSize: 12.5, fontWeight: 600, color: '#475569' }}>Status:</span>
          {['All', 'In Yard', 'In Transit'].map((st) => (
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
                <th className="sortable" onClick={() => handleSort('chassis')}>
                  Chassis No. <span className="sort-arrows">↕</span>
                </th>
                <th className="sortable" onClick={() => handleSort('model')}>
                  Model <span className="sort-arrows">↕</span>
                </th>
                <th className="sortable" onClick={() => handleSort('color')}>
                  Color <span className="sort-arrows">↕</span>
                </th>
                <th>BRANCH</th>
                <th>YARD</th>
                <th>LANE</th>
                <th>
                  KEY
                  <br />
                  NO.
                </th>
                <th>
                  KEY
                  <br />
                  COLOR
                </th>
                <th className="sortable" onClick={() => handleSort('status')}>
                  Status <span className="sort-arrows">↕</span>
                </th>
                <th className="sortable" onClick={() => handleSort('aging')}>
                  Aging <span className="sort-arrows">↕</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr
                  key={row.chassis}
                  onClick={() => navigate(`/inventory/${row.chassis}`)}
                  style={{ cursor: 'pointer' }}
                  title="Open vehicle details & photo inspection"
                >
                  <td className="chassis-cell">{row.chassis}</td>
                  <td className="model-cell">{row.model}</td>
                  <td>
                    <span className="color-dot-cell">
                      <span
                        className="color-dot"
                        style={{ background: row.colorDot }}
                      />
                      <span>{row.color}</span>
                    </span>
                  </td>
                  <td>{row.branch}</td>
                  <td>{row.yard}</td>
                  <td>{row.lane}</td>
                  <td className="tabular-nums">{row.keyNo}</td>
                  <td>
                    {row.keyColor ? (
                      <span className="color-dot-cell" style={{ whiteSpace: 'nowrap' }}>
                        <span
                          className="color-dot"
                          style={{ background: row.keyColorDot }}
                        />
                        <span>{row.keyColor}</span>
                      </span>
                    ) : (
                      <span style={{ color: '#94a3b8' }}>—</span>
                    )}
                  </td>
                  <td>
                    <span
                      className={`status-pill ${
                        row.status === 'In Yard' ? 'status-in-yard' : 'status-in-transit'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="tabular-nums">{row.aging}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', padding: 32, color: '#64748b' }}>
                    No vehicles match your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={addOpen}
        title="Add Vehicle"
        onClose={() => setAddOpen(false)}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button className="btn btn-danger" onClick={handleAddVehicle}>
              Add Vehicle
            </button>
          </>
        }
      >
        <div className="form-field">
          <label>Chassis No.</label>
          <input
            type="text"
            placeholder="e.g. MBJAB3EM904595299"
            value={form.chassis}
            onChange={(e) => setForm({ ...form, chassis: e.target.value })}
          />
        </div>
        <div className="form-field">
          <label>Model</label>
          <input
            type="text"
            value={form.model}
            onChange={(e) => setForm({ ...form, model: e.target.value })}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-field">
            <label>Yard</label>
            <input
              type="text"
              value={form.yard}
              onChange={(e) => setForm({ ...form, yard: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Lane</label>
            <input
              type="text"
              value={form.lane}
              onChange={(e) => setForm({ ...form, lane: e.target.value })}
            />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-field">
            <label>Key No.</label>
            <input
              type="text"
              placeholder="e.g. 88104"
              value={form.keyNo}
              onChange={(e) => setForm({ ...form, keyNo: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Key Color</label>
            <select
              value={form.keyColor}
              onChange={(e) => setForm({ ...form, keyColor: e.target.value })}
            >
              <option value="BLUE">BLUE</option>
              <option value="YELLOW">YELLOW</option>
              <option value="PINK">PINK</option>
              <option value="GREEN">GREEN</option>
              <option value="RED">RED</option>
            </select>
          </div>
        </div>
      </Modal>
    </>
  );
}
