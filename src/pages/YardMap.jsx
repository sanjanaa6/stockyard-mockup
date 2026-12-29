import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  LayoutGrid,
  Car,
  CheckCircle2,
  Gauge,
  Grid2x2,
  Map,
  Compass,
  BarChartHorizontal,
  PieChart,
  ChevronDown,
  Check,
  LayoutTemplate,
} from 'lucide-react';
import Modal from '../components/Modal.jsx';
import DonutGauge from '../components/DonutGauge.jsx';
import { useAppState } from '../App.jsx';
import { YARD_PILL_ORDER } from '../data/mockData.js';

const VISUAL_TEMPLATES = [
  {
    id: 'cards',
    name: 'Lane Cards',
    desc: 'Compact cards with mini slot grid',
    Icon: Grid2x2,
  },
  {
    id: 'bays',
    name: 'Parking Bays',
    desc: 'Bay-by-bay icons with codes',
    Icon: Map,
  },
  {
    id: 'blueprint',
    name: 'Blueprint Map',
    desc: 'Top-down yard plan with drive lanes',
    Icon: Compass,
  },
  {
    id: 'bars',
    name: 'Stacked Bars',
    desc: 'Proportional occupied vs free bars',
    Icon: BarChartHorizontal,
  },
  {
    id: 'donuts',
    name: 'Donut Rings',
    desc: 'Radial occupancy gauges per lane',
    Icon: PieChart,
  },
];

function lanePrefix(badge) {
  return badge
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function MiniSlotMatrix({ capacity, occupied, color }) {
  const safeCap = Math.max(1, capacity);
  const safeOcc = Math.max(0, Math.min(safeCap, occupied));
  const displaySlots = safeCap <= 25 ? safeCap : 25;
  const filledCells =
    safeCap <= 25 ? safeOcc : Math.round((safeOcc / safeCap) * displaySlots);
  const isScaled = safeCap > 25;

  return (
    <div className="mini-slot-wrap">
      <div className="mini-slot-grid" aria-label={`${safeOcc} of ${safeCap} slots occupied`}>
        {Array.from({ length: displaySlots }).map((_, idx) => {
          const isFilled = idx < filledCells;
          return (
            <span
              key={idx}
              className={`mini-slot-cell ${isFilled ? 'occupied' : 'free'}`}
              style={isFilled ? { background: color, borderColor: color } : undefined}
              title={
                isScaled
                  ? `${safeOcc} occupied / ${safeCap - safeOcc} free`
                  : `Slot ${idx + 1}: ${isFilled ? 'Occupied' : 'Free'}`
              }
            />
          );
        })}
      </div>
      {isScaled && (
        <span className="mini-slot-scale">1 box ≈ {Math.round(safeCap / 25)} slots</span>
      )}
    </div>
  );
}

/* Template 2: Bay-by-Bay Parking Bays */
function ParkingBaysTemplate({ yard, barColorForPct, onEditLane }) {
  return (
    <div className="floor-map-canvas">
      <div className="floor-map-legend-strip">
        <div className="floor-map-summary-text tabular-nums">
          <strong>{yard.occupied}</strong> occupied spaces ·{' '}
          <strong style={{ color: '#10b981' }}>{Math.max(0, yard.capacity - yard.occupied)}</strong>{' '}
          free spaces · <strong>{yard.capacity}</strong> total capacity
        </div>
        <div className="floor-map-key">
          <span className="floor-key-item">
            <span className="floor-key-swatch occupied-green" /> Occupied
          </span>
          <span className="floor-key-item">
            <span className="floor-key-swatch occupied-amber" /> Near full
          </span>
          <span className="floor-key-item">
            <span className="floor-key-swatch occupied-red" /> Critical
          </span>
          <span className="floor-key-item">
            <span className="floor-key-swatch free" /> Free space
          </span>
        </div>
      </div>

      <div className="floor-zones-list">
        {yard.lanes.map((lane) => {
          const pct = lane.capacity ? Math.round((lane.occupied / lane.capacity) * 100) : 0;
          const avail = Math.max(0, lane.capacity - lane.occupied);
          const color = barColorForPct(pct);
          const prefix = lanePrefix(lane.badge);

          return (
            <div
              key={lane.id}
              className={`floor-zone ${pct >= 90 ? 'critical' : pct >= 75 ? 'warning' : ''}`}
            >
              <div className="floor-zone-head">
                <div className="floor-zone-title-group">
                  <span
                    className="lane-badge"
                    style={{ background: lane.badgeBg, color: lane.badgeColor }}
                  >
                    {lane.badge}
                  </span>
                  <span className="floor-zone-model">{lane.model}</span>
                </div>

                <div className="floor-zone-meta tabular-nums">
                  <span>
                    <strong style={{ color }}>{lane.occupied}</strong> occupied
                  </span>
                  <span className="floor-meta-sep">·</span>
                  <span style={{ color: '#059669', fontWeight: 600 }}>{avail} free</span>
                  <span className="floor-meta-sep">·</span>
                  <span style={{ fontWeight: 700, color: '#0f172a' }}>{pct}%</span>
                  <button
                    type="button"
                    className="lane-edit-btn"
                    style={{ marginLeft: 6 }}
                    onClick={() => onEditLane(lane)}
                  >
                    Edit
                  </button>
                </div>
              </div>

              <div className="floor-bays-grid">
                {Array.from({ length: lane.capacity }).map((_, idx) => {
                  const occupiedBay = idx < lane.occupied;
                  const code = `${prefix}-${String(idx + 1).padStart(2, '0')}`;
                  return (
                    <div
                      key={idx}
                      className={`parking-bay ${occupiedBay ? 'occupied' : 'free'}`}
                      style={
                        occupiedBay
                          ? {
                              background:
                                pct >= 90
                                  ? '#fef2f2'
                                  : pct >= 75
                                  ? '#fffbeb'
                                  : '#ecfdf5',
                              borderColor: color,
                            }
                          : undefined
                      }
                      title={`${lane.badge} · Bay ${code} — ${occupiedBay ? `Occupied (${lane.model})` : 'Free Space'}`}
                    >
                      {occupiedBay ? (
                        <Car size={13} color={color} strokeWidth={2.2} />
                      ) : (
                        <span className="bay-free-dash" />
                      )}
                      <span
                        className="bay-code tabular-nums"
                        style={occupiedBay ? { color: '#334155' } : undefined}
                      >
                        {code}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Template 3: Top-down Blueprint Map with Drive Lanes */
function BlueprintTemplate({ yard, barColorForPct, onEditLane }) {
  return (
    <div className="bp-canvas">
      <div className="bp-topbar">
        <div className="bp-title-tag">
          <Compass size={13} />
          <span>{yard.name.toUpperCase()} — SCHEMATIC FLOOR PLAN</span>
        </div>
        <div className="bp-legend tabular-nums">
          <span className="bp-leg-item">
            <span className="bp-leg-box occ-green" /> Available
          </span>
          <span className="bp-leg-item">
            <span className="bp-leg-box occ-amber" /> Near full
          </span>
          <span className="bp-leg-item">
            <span className="bp-leg-box occ-red" /> Critical
          </span>
          <span className="bp-leg-item">
            <span className="bp-leg-box free" /> Open ({Math.max(0, yard.capacity - yard.occupied)})
          </span>
        </div>
      </div>

      <div className="bp-entry-road">
        <span>← ENTRY GATE</span>
        <span className="bp-road-dashes" />
        <span>MAIN DRIVEWAY</span>
        <span className="bp-road-dashes" />
        <span>EXIT GATE →</span>
      </div>

      <div className="bp-zones">
        {yard.lanes.map((lane, zIdx) => {
          const pct = lane.capacity ? Math.round((lane.occupied / lane.capacity) * 100) : 0;
          const avail = Math.max(0, lane.capacity - lane.occupied);
          const color = barColorForPct(pct);
          const bgTint =
            pct >= 90 ? '#fef2f2' : pct >= 75 ? '#fffbeb' : '#ecfdf5';
          const prefix = lanePrefix(lane.badge);

          return (
            <React.Fragment key={lane.id}>
              <div className="bp-zone-row">
                <div className="bp-zone-label-col">
                  <div className="bp-zone-name">{lane.badge}</div>
                  <div className="bp-zone-model">{lane.model}</div>
                  <div className="bp-zone-stats tabular-nums">
                    <span style={{ color }}>{lane.occupied} occ</span>
                    <span style={{ color: '#94a3b8' }}> · </span>
                    <span style={{ color: '#334155' }}>{avail} free</span>
                  </div>
                  <button
                    type="button"
                    className="bp-edit-btn"
                    onClick={() => onEditLane(lane)}
                  >
                    Edit lane
                  </button>
                </div>

                <div className="bp-stalls-grid">
                  {Array.from({ length: lane.capacity }).map((_, idx) => {
                    const isOcc = idx < lane.occupied;
                    const slotNum = String(idx + 1).padStart(2, '0');
                    return (
                      <div
                        key={idx}
                        className={`bp-stall ${isOcc ? 'occ' : 'free'}`}
                        style={
                          isOcc
                            ? { borderColor: color, background: bgTint }
                            : undefined
                        }
                        title={`${lane.badge} · Stall ${prefix}-${slotNum} — ${isOcc ? `Occupied (${lane.model})` : 'Open / Free Space'}`}
                      >
                        {isOcc ? (
                          <span className="bp-car-pill" style={{ background: color }} />
                        ) : (
                          <span className="bp-empty-line" />
                        )}
                        <span
                          className="bp-stall-num tabular-nums"
                          style={isOcc ? { color: '#0f172a' } : undefined}
                        >
                          {slotNum}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {zIdx < yard.lanes.length - 1 && zIdx % 2 === 1 && (
                <div className="bp-internal-road">
                  <span className="bp-road-dashes" />
                  <span>INTERNAL AISLE</span>
                  <span className="bp-road-dashes" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

/* Template 4: Proportional Stacked Bars */
function StackedBarsTemplate({ yard, barColorForPct, onEditLane }) {
  const maxCap = Math.max(1, ...yard.lanes.map((l) => l.capacity));

  return (
    <div className="sbars-wrap">
      <div className="sbars-header">
        <span>LANE / MODEL</span>
        <span>PROPORTIONAL SPACE (SCALE: MAX {maxCap} SLOTS)</span>
        <span style={{ textAlign: 'right' }}>OCCUPIED / FREE</span>
      </div>

      <div className="sbars-list">
        {yard.lanes.map((lane) => {
          const pct = lane.capacity ? Math.round((lane.occupied / lane.capacity) * 100) : 0;
          const avail = Math.max(0, lane.capacity - lane.occupied);
          const color = barColorForPct(pct);
          const widthScale = Math.max(16, (lane.capacity / maxCap) * 100);
          const occInnerPct = lane.capacity ? (lane.occupied / lane.capacity) * 100 : 0;

          return (
            <div key={lane.id} className="sbars-row">
              <div className="sbars-meta">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    className="lane-badge"
                    style={{ background: lane.badgeBg, color: lane.badgeColor }}
                  >
                    {lane.badge}
                  </span>
                  <button
                    type="button"
                    className="lane-edit-btn"
                    style={{ fontSize: 10.5 }}
                    onClick={() => onEditLane(lane)}
                  >
                    Edit
                  </button>
                </div>
                <span className="sbars-model">{lane.model}</span>
              </div>

              <div className="sbars-track-outer">
                <div className="sbars-track-scaled" style={{ width: `${widthScale}%` }}>
                  <div
                    className="sbars-fill-occ"
                    style={{ width: `${Math.min(100, occInnerPct)}%`, background: color }}
                    title={`${lane.occupied} occupied`}
                  >
                    {occInnerPct >= 22 && <span>{lane.occupied}</span>}
                  </div>
                  <div className="sbars-fill-free" title={`${avail} free`}>
                    {100 - occInnerPct >= 24 && <span>{avail} free</span>}
                  </div>
                </div>
              </div>

              <div className="sbars-nums tabular-nums">
                <div>
                  <strong style={{ color }}>{lane.occupied}</strong>
                  <span style={{ color: '#94a3b8' }}> / {lane.capacity}</span>
                </div>
                <div className="sbars-free-lbl">
                  {avail} free · <strong>{pct}%</strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Template 5: Donut Rings per Lane */
function DonutRingsTemplate({ yard, barColorForPct, onEditLane }) {
  return (
    <div className="lane-donut-grid">
      {yard.lanes.map((lane) => {
        const pct = lane.capacity ? Math.round((lane.occupied / lane.capacity) * 100) : 0;
        const avail = Math.max(0, lane.capacity - lane.occupied);
        const color = barColorForPct(pct);

        return (
          <div
            key={lane.id}
            className={`lane-donut-card ${pct >= 90 ? 'critical' : pct >= 75 ? 'warning' : ''}`}
          >
            <DonutGauge percent={pct} color={color} size={92} strokeWidth={9.5} />
            <div className="lane-donut-info">
              <div className="lane-donut-head">
                <span
                  className="lane-badge"
                  style={{ background: lane.badgeBg, color: lane.badgeColor }}
                >
                  {lane.badge}
                </span>
                <button
                  type="button"
                  className="lane-edit-btn"
                  onClick={() => onEditLane(lane)}
                >
                  Edit
                </button>
              </div>
              <div className="lane-model" style={{ marginTop: 6, marginBottom: 4 }}>
                {lane.model}
              </div>
              <div className="lane-donut-stats tabular-nums">
                <div>
                  <div className="yard-stat-val" style={{ color }}>
                    {lane.occupied}
                  </div>
                  <div className="yard-stat-lbl">OCCUPIED</div>
                </div>
                <div>
                  <div className="yard-stat-val" style={{ color: '#059669' }}>
                    {avail}
                  </div>
                  <div className="yard-stat-lbl">FREE</div>
                </div>
                <div>
                  <div className="yard-stat-val">{lane.capacity}</div>
                  <div className="yard-stat-lbl">TOTAL</div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function YardMap() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { yards, setYards, showToast } = useAppState();

  const urlYard = searchParams.get('yard');
  const selectedYardId =
    (urlYard && yards.some((y) => y.id === urlYard) ? urlYard : null) ||
    location.state?.yardId ||
    'banaswadi';

  const urlTemplate = searchParams.get('template');
  const template = VISUAL_TEMPLATES.some((t) => t.id === urlTemplate)
    ? urlTemplate
    : 'cards';

  const setSelectedYardId = (id) => {
    const next = new URLSearchParams(searchParams);
    next.set('yard', id);
    setSearchParams(next, { replace: true });
  };

  const setTemplate = (tplId) => {
    const next = new URLSearchParams(searchParams);
    if (tplId === 'cards') next.delete('template');
    else next.set('template', tplId);
    setSearchParams(next, { replace: true });
  };

  const [tplMenuOpen, setTplMenuOpen] = useState(false);
  const [addLaneOpen, setAddLaneOpen] = useState(false);
  const [editingLane, setEditingLane] = useState(null);
  const [laneForm, setLaneForm] = useState({ badge: '', model: '', capacity: 20, occupied: 0 });
  const tplMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (tplMenuRef.current && !tplMenuRef.current.contains(e.target)) {
        setTplMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const orderedYards = YARD_PILL_ORDER.map((id) => yards.find((y) => y.id === id)).filter(Boolean);
  const activeYard = yards.find((y) => y.id === selectedYardId) || orderedYards[0];
  const activeTemplateMeta = VISUAL_TEMPLATES.find((t) => t.id === template) || VISUAL_TEMPLATES[0];
  const ActiveTplIcon = activeTemplateMeta.Icon;

  const barColorForPct = (pct) => {
    if (pct >= 90) return '#ef4444';
    if (pct >= 75) return '#f59e0b';
    return '#10b981';
  };

  const openEditLane = (lane) => {
    setEditingLane(lane);
    setLaneForm({
      badge: lane.badge,
      model: lane.model,
      capacity: lane.capacity,
      occupied: lane.occupied,
    });
    setAddLaneOpen(true);
  };

  const handleSaveLane = () => {
    if (!laneForm.badge.trim()) return;
    setYards((prev) =>
      prev.map((y) => {
        if (y.id !== activeYard.id) return y;
        if (editingLane) {
          return {
            ...y,
            lanes: y.lanes.map((l) =>
              l.id === editingLane.id
                ? {
                    ...l,
                    badge: laneForm.badge,
                    model: laneForm.model.toUpperCase(),
                    capacity: Number(laneForm.capacity),
                    occupied: Number(laneForm.occupied),
                  }
                : l
            ),
          };
        }
        return {
          ...y,
          lanes: [
            ...y.lanes,
            {
              id: `lane-${Date.now()}`,
              badge: laneForm.badge,
              badgeBg: '#e0e7ff',
              badgeColor: '#3730a3',
              model: (laneForm.model || 'INNOVA').toUpperCase(),
              capacity: Number(laneForm.capacity) || 10,
              occupied: Number(laneForm.occupied) || 0,
            },
          ],
        };
      })
    );
    showToast(editingLane ? 'Lane updated' : 'New lane added');
    setAddLaneOpen(false);
    setEditingLane(null);
  };

  const yardFree = Math.max(0, activeYard.capacity - activeYard.occupied);

  return (
    <>
      <section className="kpi-grid-4" aria-label="Yard Map KPIs">
        <div className="kpi-card-yard">
          <div className="kpi-card-yard-header">
            <div className="kpi-mini-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
              <LayoutGrid size={13} strokeWidth={2.2} />
            </div>
            <span className="kpi-compact-label" style={{ marginTop: 0 }}>
              TOTAL CAPACITY
            </span>
          </div>
          <div className="kpi-card-yard-value tabular-nums">2117</div>
        </div>

        <div className="kpi-card-yard">
          <div className="kpi-card-yard-header">
            <div className="kpi-mini-icon" style={{ background: '#fef3c7', color: '#f59e0b' }}>
              <Car size={13} strokeWidth={2.2} />
            </div>
            <span className="kpi-compact-label" style={{ marginTop: 0 }}>
              OCCUPIED
            </span>
          </div>
          <div className="kpi-card-yard-value tabular-nums">1044</div>
        </div>

        <div className="kpi-card-yard">
          <div className="kpi-card-yard-header">
            <div className="kpi-mini-icon" style={{ background: '#dcfce7', color: '#10b981' }}>
              <CheckCircle2 size={13} strokeWidth={2.2} />
            </div>
            <span className="kpi-compact-label" style={{ marginTop: 0 }}>
              AVAILABLE
            </span>
          </div>
          <div className="kpi-card-yard-value tabular-nums" style={{ color: '#10b981' }}>
            1073
          </div>
        </div>

        <div className="kpi-card-yard">
          <div className="kpi-card-yard-header">
            <div className="kpi-mini-icon" style={{ background: '#ede9fe', color: '#7c3aed' }}>
              <Gauge size={13} strokeWidth={2.2} />
            </div>
            <span className="kpi-compact-label" style={{ marginTop: 0 }}>
              UTILIZATION
            </span>
          </div>
          <div className="kpi-card-yard-value tabular-nums">49%</div>
        </div>
      </section>

      <div className="legend-row" style={{ flexWrap: 'wrap' }}>
        <span className="legend-item">
          <span className="legend-dot" style={{ background: '#10b981' }} />
          Available (&lt;75%)
        </span>
        <span className="legend-item">
          <span className="legend-dot" style={{ background: '#f59e0b' }} />
          Near capacity (75–89%)
        </span>
        <span className="legend-item">
          <span className="legend-dot" style={{ background: '#ef4444' }} />
          Critical (90%+)
        </span>
        <span className="legend-item">
          <span className="floor-key-swatch occupied-green" style={{ width: 11, height: 11 }} />
          Occupied space
        </span>
        <span className="legend-item">
          <span className="floor-key-swatch free" style={{ width: 11, height: 11 }} />
          Free space
        </span>
      </div>

      <section className="yard-pills-wrap" role="tablist" aria-label="Select yard">
        {orderedYards.map((yard) => (
          <button
            key={yard.id}
            role="tab"
            aria-selected={yard.id === activeYard.id}
            className={`yard-pill ${yard.id === activeYard.id ? 'active' : ''}`}
            onClick={() => setSelectedYardId(yard.id)}
          >
            <span className="yard-pill-name">{yard.name}</span>
            <span className="yard-pill-branch">{yard.branch}</span>
          </button>
        ))}
      </section>

      <section className="card yard-detail-card">
        <div className="yard-detail-header">
          <div>
            <h2 className="yard-detail-title">{activeYard.name}</h2>
            <p className="yard-detail-sub">
              {activeYard.lanes.length} lanes · {activeYard.branch}
            </p>
          </div>
          <div className="yard-detail-right tabular-nums">
            <span>
              Capacity: <strong>{activeYard.capacity}</strong>
            </span>
            <span>
              Occupied:{' '}
              <strong>
                {activeYard.occupied} ({activeYard.pct}%)
              </strong>
            </span>
            <span style={{ color: '#059669', fontWeight: 600 }}>
              Free: <strong>{yardFree}</strong>
            </span>

            {/* Choose Template Selector */}
            <div className="popover-anchor" ref={tplMenuRef}>
              <button
                type="button"
                className="btn btn-outline tpl-trigger-btn"
                onClick={() => setTplMenuOpen((o) => !o)}
                aria-expanded={tplMenuOpen}
                aria-haspopup="menu"
              >
                <LayoutTemplate size={14} color="#64748b" />
                <span className="tpl-trigger-muted">Template:</span>
                <ActiveTplIcon size={13.5} color="#dc2626" />
                <strong>{activeTemplateMeta.name}</strong>
                <ChevronDown size={13.5} color="#64748b" />
              </button>

              {tplMenuOpen && (
                <div className="tpl-dropdown" role="menu" aria-label="Choose visual template">
                  <div className="tpl-dropdown-head">Choose Visual Template</div>
                  {VISUAL_TEMPLATES.map((tpl) => {
                    const Icon = tpl.Icon;
                    const active = tpl.id === template;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        role="menuitem"
                        className={`tpl-option ${active ? 'active' : ''}`}
                        onClick={() => {
                          setTemplate(tpl.id);
                          setTplMenuOpen(false);
                          showToast(`Switched to ${tpl.name} template`);
                        }}
                      >
                        <div className={`tpl-option-icon ${active ? 'active' : ''}`}>
                          <Icon size={15} />
                        </div>
                        <div className="tpl-option-text">
                          <div className="tpl-option-name">{tpl.name}</div>
                          <div className="tpl-option-desc">{tpl.desc}</div>
                        </div>
                        {active && <Check size={15} color="#dc2626" strokeWidth={2.5} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              className="btn btn-soft-coral"
              style={{ height: 34, padding: '0 14px', fontSize: 12.5 }}
              onClick={() => {
                setEditingLane(null);
                setLaneForm({ badge: '', model: 'INNOVA', capacity: 20, occupied: 0 });
                setAddLaneOpen(true);
              }}
            >
              + Add Lane
            </button>
          </div>
        </div>

        {/* Dual-Segment Visual Occupancy vs Free Space Bar */}
        <div className="yard-space-bar-wrap">
          <div className="yard-bar-track" style={{ marginBottom: 6, height: 10, display: 'flex' }}>
            <div
              className="yard-bar-fill"
              style={{
                width: `${activeYard.pct}%`,
                background: '#ef4444',
                borderRadius: activeYard.pct >= 100 ? 999 : '999px 0 0 999px',
                transition: 'width 0.3s ease',
              }}
              title={`${activeYard.occupied} occupied (${activeYard.pct}%)`}
            />
            <div
              style={{
                flex: 1,
                background:
                  'repeating-linear-gradient(45deg, #f1f5f9, #f1f5f9 4px, #e2e8f0 4px, #e2e8f0 8px)',
              }}
              title={`${yardFree} free spaces (${100 - activeYard.pct}%)`}
            />
          </div>
          <div className="yard-space-bar-labels tabular-nums">
            <span style={{ color: '#dc2626', fontWeight: 600 }}>
              ■ Occupied: {activeYard.occupied} slots ({activeYard.pct}%)
            </span>
            <span style={{ color: '#475569', fontWeight: 600 }}>
              □ Free space: {yardFree} slots ({100 - activeYard.pct}%)
            </span>
          </div>
        </div>

        {/* Selected Template Render */}
        {template === 'cards' && (
          <div className="lane-grid-4">
            {activeYard.lanes.map((lane) => {
              const pct = lane.capacity ? Math.round((lane.occupied / lane.capacity) * 100) : 0;
              const avail = Math.max(0, lane.capacity - lane.occupied);
              const dotColor = barColorForPct(pct);
              const isWarn = pct >= 75 && pct < 90;
              const isCrit = pct >= 90;

              return (
                <div
                  key={lane.id}
                  className={`lane-card ${isCrit ? 'critical' : isWarn ? 'warning' : ''}`}
                  onClick={() => setTemplate('bays')}
                  style={{ cursor: 'pointer' }}
                  title="Click to open Parking Bays template"
                >
                  <div className="lane-card-top">
                    <span
                      className="lane-badge"
                      style={{ background: lane.badgeBg, color: lane.badgeColor }}
                    >
                      {lane.badge}
                    </span>
                    <button
                      className="lane-edit-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditLane(lane);
                      }}
                    >
                      <span
                        style={{
                          width: 7.5,
                          height: 7.5,
                          borderRadius: 999,
                          background: dotColor,
                          display: 'inline-block',
                        }}
                      />
                      Edit
                    </button>
                  </div>

                  <div className="lane-model">{lane.model}</div>

                  <div className="lane-stat-row tabular-nums">
                    <span>Capacity</span>
                    <strong>{lane.capacity}</strong>
                  </div>
                  <div className="lane-stat-row tabular-nums">
                    <span>Occupied</span>
                    <strong>{lane.occupied}</strong>
                  </div>

                  <MiniSlotMatrix
                    capacity={lane.capacity}
                    occupied={lane.occupied}
                    color={dotColor}
                  />

                  <div className="lane-bar-track">
                    <div
                      className="lane-bar-fill"
                      style={{ width: `${Math.min(100, pct)}%`, background: dotColor }}
                    />
                  </div>

                  <div className="lane-card-foot-row tabular-nums">
                    <span className="lane-avail">{avail} available</span>
                    <span className="lane-pct-mini" style={{ color: dotColor }}>
                      {pct}% full
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {template === 'bays' && (
          <ParkingBaysTemplate
            yard={activeYard}
            barColorForPct={barColorForPct}
            onEditLane={openEditLane}
          />
        )}

        {template === 'blueprint' && (
          <BlueprintTemplate
            yard={activeYard}
            barColorForPct={barColorForPct}
            onEditLane={openEditLane}
          />
        )}

        {template === 'bars' && (
          <StackedBarsTemplate
            yard={activeYard}
            barColorForPct={barColorForPct}
            onEditLane={openEditLane}
          />
        )}

        {template === 'donuts' && (
          <DonutRingsTemplate
            yard={activeYard}
            barColorForPct={barColorForPct}
            onEditLane={openEditLane}
          />
        )}
      </section>

      <Modal
        open={addLaneOpen}
        title={editingLane ? `Edit Lane — ${editingLane.badge}` : `Add Lane to ${activeYard.name}`}
        onClose={() => setAddLaneOpen(false)}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setAddLaneOpen(false)}>
              Cancel
            </button>
            <button className="btn btn-danger" onClick={handleSaveLane}>
              {editingLane ? 'Save Changes' : 'Create Lane'}
            </button>
          </>
        }
      >
        <div className="form-field">
          <label>Lane Name / Zone</label>
          <input
            type="text"
            placeholder="e.g. Terrace"
            value={laneForm.badge}
            onChange={(e) => setLaneForm({ ...laneForm, badge: e.target.value })}
          />
        </div>
        <div className="form-field">
          <label>Assigned Model</label>
          <input
            type="text"
            value={laneForm.model}
            onChange={(e) => setLaneForm({ ...laneForm, model: e.target.value })}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-field">
            <label>Capacity</label>
            <input
              type="number"
              value={laneForm.capacity}
              onChange={(e) => setLaneForm({ ...laneForm, capacity: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Occupied</label>
            <input
              type="number"
              value={laneForm.occupied}
              onChange={(e) => setLaneForm({ ...laneForm, occupied: e.target.value })}
            />
          </div>
        </div>
      </Modal>
    </>
  );
}
