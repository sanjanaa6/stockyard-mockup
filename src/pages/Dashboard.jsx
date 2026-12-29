import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Car,
  Activity,
  Warehouse,
  ClipboardList,
  Truck,
  KeyRound,
  LayoutGrid,
  Clock,
  ChevronRight,
  PlusSquare,
  Upload,
  Download,
  Move,
  Plus,
  UserPlus,
  TrendingDown,
} from 'lucide-react';
import DonutGauge from '../components/DonutGauge.jsx';
import Modal from '../components/Modal.jsx';
import LogMovementModal from '../components/LogMovementModal.jsx';
import VehicleTypeBadge from '../components/VehicleTypeBadge.jsx';
import VehicleIdentifyModal from '../components/VehicleIdentifyModal.jsx';
import { useAppState } from '../App.jsx';

const KPI_CARDS = [
  // Row 1: Stock Total → Live Stock = In Yard + In Transit
  {
    label: 'TOTAL VEHICLES',
    value: '1,053',
    sub: '50% of 2,117 capacity',
    pct: 50,
    color: '#dc2626',
    bg: '#fee2e2',
    Icon: Car,
  },
  {
    label: 'LIVE STOCK',
    value: '1,053',
    sub: 'In yard + in transit · 100% of total',
    pct: 100,
    color: '#0d9488',
    bg: '#ccfbf1',
    Icon: Activity,
  },
  {
    label: 'IN YARD',
    value: '1,044',
    sub: '99% of total stock',
    pct: 99,
    color: '#16a34a',
    bg: '#dcfce7',
    Icon: Warehouse,
  },
  {
    label: 'IN TRANSIT',
    value: '9',
    sub: '1% of total stock',
    pct: 3,
    color: '#f59e0b',
    bg: '#fef3c7',
    Icon: Truck,
  },
  // Row 2: Capacity (under Total), Pipeline (under Live Stock), Attention alerts
  {
    label: 'AVAILABLE SLOTS',
    value: '1,073',
    sub: '51% free · 13 yards',
    pct: 51,
    color: '#7c3aed',
    bg: '#ede9fe',
    Icon: LayoutGrid,
  },
  {
    label: 'ORDERED',
    value: '0',
    sub: '0% of total stock',
    pct: 0,
    color: '#2563eb',
    bg: '#dbeafe',
    Icon: ClipboardList,
  },
  {
    label: 'AGING',
    value: '41',
    sub: '4% of stock',
    pct: 5,
    color: '#dc2626',
    bg: '#fee2e2',
    Icon: Clock,
    attention: true,
  },
  {
    label: 'MISSING KEYS',
    value: '0',
    sub: '0% of inventory',
    pct: 0,
    color: '#e11d48',
    bg: '#ffe4e6',
    Icon: KeyRound,
  },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { yards, vehicles, setVehicles, selectedBranch, showToast } = useAppState();
  const [quickModal, setQuickModal] = useState(null);

  const typeCounts = vehicles.reduce(
    (acc, v) => {
      const t = v.type || 'New';
      acc[t] = (acc[t] || 0) + 1;
      return acc;
    },
    { New: 0, Used: 0, 'Test Drive': 0 }
  );

  const visibleYards =
    selectedBranch === 'All Branches'
      ? yards
      : yards.filter((y) => y.branch.toLowerCase() === selectedBranch.toLowerCase());

  const quickActions = [
    {
      label: 'Add Lane',
      Icon: PlusSquare,
      iconColor: '#2563eb',
      iconBg: '#eff6ff',
      onClick: () => navigate('/yard-map'),
    },
    {
      label: 'Upload Excel',
      Icon: Upload,
      iconColor: '#059669',
      iconBg: '#ecfdf5',
      onClick: () => setQuickModal('upload'),
    },
    {
      label: 'Download Report',
      Icon: Download,
      iconColor: '#7c3aed',
      iconBg: '#f5f3ff',
      onClick: () => showToast('Stockyard report downloaded (CSV)'),
    },
    {
      label: 'Move Vehicle',
      Icon: Move,
      iconColor: '#d97706',
      iconBg: '#fffbeb',
      onClick: () => setQuickModal('move'),
    },
    {
      label: 'Add Vehicle',
      Icon: Plus,
      iconColor: '#dc2626',
      iconBg: '#fef2f2',
      onClick: () => setQuickModal('identify'),
    },
    {
      label: 'Onboard User',
      Icon: UserPlus,
      iconColor: '#0d9488',
      iconBg: '#f0fdfa',
      onClick: () => navigate('/users-roles'),
    },
  ];

  return (
    <>
      <section className="kpi-grid-8" aria-label="Dashboard KPIs">
        {KPI_CARDS.map((card) => {
          const Icon = card.Icon;
          return (
            <div key={card.label} className="kpi-card-tall">
              <div className="kpi-card-top">
                <div
                  className="kpi-icon-circle"
                  style={{ background: card.bg, color: card.color }}
                >
                  <Icon size={17} strokeWidth={2} />
                </div>
                {card.attention && (
                  <span className="attention-badge">
                    <TrendingDown size={11} strokeWidth={2.2} />
                    Attention
                  </span>
                )}
              </div>
              <div className="kpi-label">{card.label}</div>
              <div className="kpi-value-lg tabular-nums">{card.value}</div>
              <div className="kpi-sub">{card.sub}</div>
              <div className="kpi-progress-track">
                <div
                  className="kpi-progress-fill"
                  style={{ width: `${card.pct}%`, background: card.color }}
                />
              </div>
            </div>
          );
        })}
      </section>

      <section className="dashboard-row-2">
        <div className="card yard-overview-card">
          <div className="section-card-header">
            <div>
              <h2 className="section-card-title">Yard Overview</h2>
              <p className="section-card-sub">Live occupancy across all yards</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="dash-type-pills">
                {['New', 'Used', 'Test Drive'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    className="dash-type-pill-btn"
                    onClick={() => navigate(`/inventory?type=${encodeURIComponent(t)}`)}
                    title={`View ${t} vehicles in Inventory`}
                  >
                    <VehicleTypeBadge type={t} compact />
                    <strong className="tabular-nums">{typeCounts[t]}</strong>
                  </button>
                ))}
              </div>
              <Link to="/yard-map" className="view-details-link">
                View details <ChevronRight size={14} strokeWidth={2.2} />
              </Link>
            </div>
          </div>

          <div className="yard-donut-grid">
            {visibleYards.slice(0, 6).map((yard) => {
              const free = yard.capacity - yard.occupied;
              return (
                <div
                  key={yard.id}
                  className="yard-donut-item"
                  onClick={() => navigate('/yard-map', { state: { yardId: yard.id } })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      navigate('/yard-map', { state: { yardId: yard.id } });
                    }
                  }}
                >
                  <DonutGauge percent={yard.pct} color={yard.ringColor} size={86} strokeWidth={9} />
                  <div className="yard-donut-meta">
                    <h3 className="yard-donut-name">{yard.name}</h3>
                    <div className="yard-donut-slots tabular-nums">
                      <strong>{yard.occupied}</strong> / {yard.capacity} slots
                    </div>
                    <div className="yard-donut-divider" />
                    <div className="yard-donut-stats tabular-nums">
                      <div>
                        <div className="yard-stat-val">{free}</div>
                        <div className="yard-stat-lbl">FREE</div>
                      </div>
                      <div>
                        <div className="yard-stat-val">
                          {yard.lanesActive}/{yard.lanesTotal}
                        </div>
                        <div className="yard-stat-lbl">LANES</div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card quick-actions-card">
          <div className="section-card-header" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="section-card-title">Quick Actions</h2>
              <p className="section-card-sub">Common operational tasks</p>
            </div>
          </div>

          <div className="quick-actions-grid">
            {quickActions.map((act) => {
              const Icon = act.Icon;
              return (
                <button
                  key={act.label}
                  className="quick-action-tile"
                  onClick={act.onClick}
                  type="button"
                >
                  <div
                    className="quick-action-icon"
                    style={{ background: act.iconBg, color: act.iconColor }}
                  >
                    <Icon size={18} strokeWidth={2} />
                  </div>
                  <span className="quick-action-label">{act.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <Modal
        open={quickModal === 'upload'}
        title="Upload Excel Sheet"
        onClose={() => setQuickModal(null)}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setQuickModal(null)}>
              Cancel
            </button>
            <button
              className="btn btn-danger"
              onClick={() => {
                setQuickModal(null);
                showToast('Excel inventory file imported successfully');
              }}
            >
              Import Vehicles
            </button>
          </>
        }
      >
        <div
          style={{
            border: '2px dashed #cbd5e1',
            borderRadius: 12,
            padding: '28px 20px',
            textAlign: 'center',
            background: '#fafbfd',
          }}
        >
          <Upload size={28} color="#64748b" style={{ marginBottom: 8 }} />
          <div style={{ fontWeight: 600, fontSize: 13.5, color: '#0f172a' }}>
            Drop your .xlsx or .csv file here
          </div>
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
            Columns supported: Chassis No., Model, Color, Branch, Yard, Lane, Key No.
          </div>
        </div>
      </Modal>

      <LogMovementModal
        open={quickModal === 'move'}
        onClose={() => setQuickModal(null)}
      />

      <VehicleIdentifyModal
        open={quickModal === 'identify'}
        onClose={() => setQuickModal(null)}
        onAddVehicle={(vehicle) => {
          setVehicles((prev) => [vehicle, ...prev]);
          showToast(`${vehicle.type} vehicle (${vehicle.chassis}) added as Ordered`);
        }}
      />
    </>
  );
}
