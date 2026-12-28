import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
import VehicleTypeBadge from '../components/VehicleTypeBadge.jsx';
import VehicleIdentifyModal from '../components/VehicleIdentifyModal.jsx';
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

const CATEGORY_TABS = ['All', 'New', 'Used', 'Test Drive'];

export default function Inventory() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { vehicles, setVehicles, selectedBranch, showToast } = useAppState();
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [typeFilter, setTypeFilter] = useState(() => {
    const param = searchParams.get('type');
    return CATEGORY_TABS.includes(param) ? param : 'All';
  });
  const [statusFilter, setStatusFilter] = useState(() => searchParams.get('status') || 'All');
  const [showFilters, setShowFilters] = useState(() => Boolean(searchParams.get('status')));
  const [sortCol, setSortCol] = useState(null);
  const [sortAsc, setSortAsc] = useState(true);
  const identifyOpen = searchParams.get('new') === 'vehicle';

  const setIdentifyOpen = (open) => {
    const next = new URLSearchParams(searchParams);
    if (open) next.set('new', 'vehicle');
    else next.delete('new');
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    const param = searchParams.get('type');
    if (param && CATEGORY_TABS.includes(param)) {
      setTypeFilter(param);
    } else if (!param) {
      setTypeFilter('All');
    }
    const st = searchParams.get('status');
    setStatusFilter(st || 'All');
  }, [searchParams]);

  const handleSelectType = (nextType) => {
    setTypeFilter(nextType);
    const next = new URLSearchParams(searchParams);
    if (nextType === 'All') next.delete('type');
    else next.set('type', nextType);
    setSearchParams(next, { replace: true });
  };

  const handleSelectStatus = (nextStatus) => {
    setStatusFilter(nextStatus);
    const next = new URLSearchParams(searchParams);
    if (nextStatus === 'All') next.delete('status');
    else next.set('status', nextStatus);
    setSearchParams(next, { replace: true });
  };

  const handleSort = (col) => {
    if (sortCol === col) {
      setSortAsc(!sortAsc);
    } else {
      setSortCol(col);
      setSortAsc(true);
    }
  };

  const branchScoped = useMemo(() => {
    if (selectedBranch === 'All Branches') return vehicles;
    return vehicles.filter((v) => v.branch.toLowerCase() === selectedBranch.toLowerCase());
  }, [vehicles, selectedBranch]);

  const counts = useMemo(() => {
    const c = { All: branchScoped.length, New: 0, Used: 0, 'Test Drive': 0 };
    branchScoped.forEach((v) => {
      const t = v.type || 'New';
      c[t] = (c[t] || 0) + 1;
    });
    return c;
  }, [branchScoped]);

  const filtered = useMemo(() => {
    let rows = [...branchScoped];
    if (typeFilter !== 'All') {
      rows = rows.filter((v) => (v.type || 'New') === typeFilter);
    }
    if (statusFilter !== 'All') {
      rows = rows.filter((v) => v.status === statusFilter);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      rows = rows.filter(
        (v) =>
          v.chassis.toLowerCase().includes(q) ||
          (v.regNo || '').toLowerCase().includes(q) ||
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
  }, [branchScoped, typeFilter, statusFilter, query, sortCol, sortAsc]);

  const handleAddVehicle = (vehicle) => {
    setVehicles((prev) => [vehicle, ...prev]);
    handleSelectType('All');
    showToast(`${vehicle.type} vehicle (${vehicle.chassis}) added as Ordered`);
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

      {/* Segregation Tabs: All / New / Used / Test Drive */}
      <div className="inv-seg-row">
        <div className="segmented-tabs inv-seg-tabs" role="tablist" aria-label="Filter by vehicle category">
          {CATEGORY_TABS.map((tab) => {
            const active = typeFilter === tab;
            return (
              <button
                key={tab}
                role="tab"
                aria-selected={active}
                className={`segmented-tab inv-seg-tab ${active ? 'active' : ''}`}
                onClick={() => handleSelectType(tab)}
              >
                {tab !== 'All' && (
                  <span
                    className="vtype-dot"
                    style={{
                      background:
                        tab === 'New' ? '#4f46e5' : tab === 'Used' ? '#9333ea' : '#0d9488',
                    }}
                  />
                )}
                <span>{tab}</span>
                <span className={`inv-seg-count ${active ? 'active' : ''}`}>{counts[tab]}</span>
              </button>
            );
          })}
        </div>

        <span className="inv-seg-hint">
          Click any vehicle row to open details &amp; 4-side inspection photos
        </span>
      </div>

      <section className="toolbar-row">
        <div className="search-box">
          <Search size={15} className="search-box-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search chassis, reg. plate, model, yard, lane..."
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
        <button className="btn btn-outline" onClick={() => setIdentifyOpen(true)}>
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
              onClick={() => handleSelectStatus(st)}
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
                <th className="sortable" onClick={() => handleSort('type')}>
                  Type <span className="sort-arrows">↕</span>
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
                  <td className="chassis-cell">
                    <div>{row.chassis}</div>
                    {row.regNo && (
                      <div className="reg-plate-mini tabular-nums">{row.regNo}</div>
                    )}
                  </td>
                  <td>
                    <VehicleTypeBadge type={row.type || 'New'} />
                  </td>
                  <td className="model-cell">{row.model}</td>
                  <td>
                    <span className="color-dot-cell">
                      <span className="color-dot" style={{ background: row.colorDot }} />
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
                        <span className="color-dot" style={{ background: row.keyColorDot }} />
                        <span>{row.keyColor}</span>
                      </span>
                    ) : (
                      <span style={{ color: '#94a3b8' }}>—</span>
                    )}
                  </td>
                  <td>
                    <span
                      className={`status-pill ${
                        row.status === 'In Yard'
                          ? 'status-in-yard'
                          : row.status === 'Ordered'
                          ? 'status-ordered'
                          : 'status-in-transit'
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
                  <td colSpan={11} style={{ textAlign: 'center', padding: 32, color: '#64748b' }}>
                    No vehicles match your search or category filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <VehicleIdentifyModal
        open={identifyOpen}
        onClose={() => setIdentifyOpen(false)}
        onAddVehicle={handleAddVehicle}
      />
    </>
  );
}
