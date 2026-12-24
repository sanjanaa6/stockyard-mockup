import React, { useState } from 'react';
import { Gauge, CheckCircle2, Truck, AlertTriangle, ClipboardList } from 'lucide-react';
import Modal from '../components/Modal.jsx';
import {
  MODELS_CHART_DATA,
  CHECKINS_CHECKOUTS_DATA,
  AGING_DIST_DATA,
  DEALER_STOCK_DATA,
  OCCUPANCY_TREND_DATA,
  AUDIT_LOGS,
} from '../data/mockData.js';

function VehiclesByModelChart() {
  const [hoverIdx, setHoverIdx] = useState(null);
  const w = 480;
  const h = 235;
  const padL = 36;
  const padR = 10;
  const padT = 12;
  const padB = 26;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const maxVal = 340;
  const ticks = [0, 85, 170, 255, 340];
  const step = chartW / MODELS_CHART_DATA.length;
  const barW = Math.max(12, step * 0.72);

  return (
    <div style={{ position: 'relative', marginTop: 12 }}>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: 'block', overflow: 'visible' }}>
        {ticks.map((t) => {
          const y = padT + chartH - (t / maxVal) * chartH;
          return (
            <g key={t}>
              <line
                x1={padL}
                x2={w - padR}
                y1={y}
                y2={y}
                stroke="#f1f5f9"
                strokeDasharray="3 3"
              />
              <text
                x={padL - 6}
                y={y + 3.5}
                textAnchor="end"
                fontSize="9.5"
                fill="#64748b"
              >
                {t}
              </text>
            </g>
          );
        })}
        <line
          x1={padL}
          x2={padL}
          y1={padT}
          y2={padT + chartH}
          stroke="#94a3b8"
          strokeWidth="0.8"
        />
        <line
          x1={padL}
          x2={w - padR}
          y1={padT + chartH}
          y2={padT + chartH}
          stroke="#94a3b8"
          strokeWidth="0.8"
        />
        {MODELS_CHART_DATA.map((d, i) => {
          const bh = Math.max(1.5, (d.value / maxVal) * chartH);
          const x = padL + i * step + (step - barW) / 2;
          const y = padT + chartH - bh;
          return (
            <g
              key={i}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={x}
                y={y}
                width={barW}
                height={bh}
                rx={3}
                ry={3}
                fill={d.color}
                opacity={hoverIdx === null || hoverIdx === i ? 1 : 0.72}
              />
              <text
                x={x + barW / 2}
                y={padT + chartH + 14}
                textAnchor="middle"
                fontSize="7.8"
                fill="#64748b"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
      {hoverIdx !== null && (
        <div
          style={{
            position: 'absolute',
            top: 4,
            right: 8,
            background: '#141c2b',
            color: '#fff',
            fontSize: 11.5,
            padding: '5px 10px',
            borderRadius: 7,
            pointerEvents: 'none',
          }}
        >
          <strong>{MODELS_CHART_DATA[hoverIdx].full}</strong>: {MODELS_CHART_DATA[hoverIdx].value}
        </div>
      )}
    </div>
  );
}

function CheckInsVsCheckOutsChart() {
  const [hover, setHover] = useState(null);
  const w = 480;
  const h = 212;
  const padL = 42;
  const padR = 12;
  const padT = 14;
  const padB = 26;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const maxVal = 3400;
  const ticks = [0, 850, 1700, 2550, 3400];
  const groupW = chartW / CHECKINS_CHECKOUTS_DATA.length;
  const barW = 24;

  return (
    <div style={{ position: 'relative', marginTop: 4 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 12,
          fontSize: 11,
          marginBottom: 4,
          paddingRight: 8,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#ec4899' }}>
          <span style={{ width: 7, height: 7, borderRadius: 999, background: '#ec4899' }} />
          Check-ins
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#3b82f6' }}>
          <span style={{ width: 7, height: 7, borderRadius: 999, background: '#3b82f6' }} />
          Check-outs
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: 'block' }}>
        {ticks.map((t) => {
          const y = padT + chartH - (t / maxVal) * chartH;
          return (
            <g key={t}>
              <line x1={padL} x2={w - padR} y1={y} y2={y} stroke="#f1f5f9" />
              <line x1={padL - 4} x2={padL} y1={y} y2={y} stroke="#64748b" strokeWidth="0.9" />
              <text x={padL - 7} y={y + 3.5} textAnchor="end" fontSize="9.5" fill="#64748b">
                {t}
              </text>
            </g>
          );
        })}
        <line x1={padL} x2={padL} y1={padT} y2={padT + chartH} stroke="#64748b" strokeWidth="0.9" />
        <line x1={padL} x2={w - padR} y1={padT + chartH} y2={padT + chartH} stroke="#64748b" strokeWidth="0.9" />

        {CHECKINS_CHECKOUTS_DATA.map((d, i) => {
          const cx = padL + i * groupW + groupW / 2;
          const hIn = (d.checkIns / maxVal) * chartH;
          const hOut = (d.checkOuts / maxVal) * chartH;
          return (
            <g
              key={d.month}
              onMouseEnter={() => setHover(d)}
              onMouseLeave={() => setHover(null)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={cx - barW - 2.5}
                y={padT + chartH - hIn}
                width={barW}
                height={hIn}
                rx={3}
                ry={3}
                fill="#ee4490"
              />
              <rect
                x={cx + 2.5}
                y={padT + chartH - hOut}
                width={barW}
                height={hOut}
                rx={3}
                ry={3}
                fill="#3b82f6"
              />
              <text x={cx} y={padT + chartH + 15} textAnchor="middle" fontSize="9.5" fill="#64748b">
                {d.month}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="chart-scrollbar-mock" aria-hidden="true">
        <span className="chart-scrollbar-arrow left" />
        <span className="chart-scrollbar-track" />
        <span className="chart-scrollbar-arrow right" />
      </div>
      {hover && (
        <div
          style={{
            position: 'absolute',
            top: 22,
            left: 52,
            background: '#141c2b',
            color: '#fff',
            fontSize: 11,
            padding: '5px 9px',
            borderRadius: 6,
            pointerEvents: 'none',
          }}
        >
          <strong>{hover.month}</strong> · In: {hover.checkIns.toLocaleString()} · Out:{' '}
          {hover.checkOuts.toLocaleString()}
        </div>
      )}
    </div>
  );
}

function StatusMixPie() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, justifyContent: 'center', paddingTop: 12 }}>
      <svg width="176" height="176" viewBox="0 0 176 176">
        <circle cx="88" cy="88" r="82" fill="#10b981" />
        {/* Tiny orange slice (~1% In Transit) pointing right */}
        <path
          d="M 88 88 L 170 88 A 82 82 0 0 1 169.8 94.5 Z"
          fill="#f59e0b"
        />
      </svg>
      <div className="chart-legend-inline" style={{ marginTop: 18 }}>
        <span className="chart-legend-item" style={{ color: '#f59e0b' }}>
          <span className="chart-legend-dot" style={{ background: '#f59e0b' }} />
          In Transit
        </span>
        <span className="chart-legend-item" style={{ color: '#10b981' }}>
          <span className="chart-legend-dot" style={{ background: '#10b981' }} />
          In Yard
        </span>
        <span className="chart-legend-item" style={{ color: '#3b82f6' }}>
          <span className="chart-legend-dot" style={{ background: '#3b82f6' }} />
          Ordered
        </span>
      </div>
    </div>
  );
}

function AgingDistributionChart() {
  const size = 112;
  const r = 42;
  const circ = 2 * Math.PI * r;
  const total = 318 + 161 + 565;
  const segs = [
    { val: 318, color: '#10b981' },
    { val: 565, color: '#f59e0b' },
    { val: 161, color: '#3b82f6' },
  ];
  let acc = 0;

  return (
    <div className="aging-layout">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ flexShrink: 0 }}>
        {segs.map((s, idx) => {
          const len = (s.val / total) * circ;
          const dash = `${Math.max(0, len - 3)} ${circ}`;
          const offset = -acc;
          acc += len;
          return (
            <circle
              key={idx}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="17"
              strokeDasharray={dash}
              strokeDashoffset={offset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          );
        })}
      </svg>

      <div className="aging-bars">
        {AGING_DIST_DATA.map((item) => {
          const pct = (item.count / total) * 100;
          return (
            <div key={item.label}>
              <div className="aging-bar-item-top">
                <span className="aging-bar-item-label">
                  <span className="chart-legend-dot" style={{ background: item.color }} />
                  {item.label}
                </span>
                <span className="aging-bar-item-count tabular-nums">{item.count}</span>
              </div>
              <div className="aging-bar-track">
                <div
                  className="aging-bar-fill"
                  style={{ width: `${pct}%`, background: item.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function KeyStatusDonut() {
  const size = 176;
  const r = 68;
  const circ = 2 * Math.PI * r;
  // Exact visual match: orange top-right (~17%), blue bottom (~53%), green top-left (~30%)
  const segs = [
    { pct: 0.16, color: '#f59e0b' },
    { pct: 0.55, color: '#3b82f6' },
    { pct: 0.29, color: '#10b981' },
  ];
  let acc = 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, justifyContent: 'center', paddingTop: 12 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {segs.map((s, idx) => {
          const len = s.pct * circ;
          const dash = `${len - 3} ${circ}`;
          const offset = -acc;
          acc += len;
          return (
            <circle
              key={idx}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="26"
              strokeDasharray={dash}
              strokeDashoffset={offset}
              transform={`rotate(-52 ${size / 2} ${size / 2})`}
            />
          );
        })}
      </svg>
      <div className="chart-legend-inline" style={{ marginTop: 18 }}>
        <span className="chart-legend-item" style={{ color: '#3b82f6' }}>
          <span className="chart-legend-dot" style={{ background: '#3b82f6' }} />
          Assigned
        </span>
        <span className="chart-legend-item" style={{ color: '#10b981' }}>
          <span className="chart-legend-dot" style={{ background: '#10b981' }} />
          In Board
        </span>
        <span className="chart-legend-item" style={{ color: '#ef4444' }}>
          <span className="chart-legend-dot" style={{ background: '#ef4444' }} />
          Missing
        </span>
        <span className="chart-legend-item" style={{ color: '#f59e0b' }}>
          <span className="chart-legend-dot" style={{ background: '#f59e0b' }} />
          Pending
        </span>
      </div>
    </div>
  );
}

function OccupancyTrendChart() {
  const w = 480;
  const h = 212;
  const padL = 38;
  const padR = 22;
  const padT = 16;
  const padB = 26;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const maxVal = 1200;
  const ticks = [0, 300, 600, 900, 1200];

  const pts = OCCUPANCY_TREND_DATA.map((d, i) => ({
    ...d,
    x: padL + (i / (OCCUPANCY_TREND_DATA.length - 1)) * chartW,
    y: padT + chartH - (d.value / maxVal) * chartH,
  }));

  const pathD = `M ${pts[0].x} ${pts[0].y} C ${pts[0].x + 80} ${pts[0].y - 95}, ${
    pts[1].x - 70
  } ${pts[1].y}, ${pts[1].x} ${pts[1].y} C ${pts[1].x + 70} ${pts[1].y}, ${
    pts[2].x - 70
  } ${pts[2].y}, ${pts[2].x} ${pts[2].y}`;

  return (
    <div style={{ marginTop: 12 }}>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: 'block' }}>
        {ticks.map((t) => {
          const y = padT + chartH - (t / maxVal) * chartH;
          return (
            <g key={t}>
              <line x1={padL} x2={w - padR} y1={y} y2={y} stroke="#f1f5f9" strokeDasharray="3 3" />
              <line x1={padL - 4} x2={padL} y1={y} y2={y} stroke="#64748b" strokeWidth="0.9" />
              <text x={padL - 7} y={y + 3.5} textAnchor="end" fontSize="9.5" fill="#64748b">
                {t}
              </text>
            </g>
          );
        })}
        <line x1={padL} x2={padL} y1={padT} y2={padT + chartH} stroke="#64748b" strokeWidth="0.9" />
        <line x1={padL} x2={w - padR} y1={padT + chartH} y2={padT + chartH} stroke="#64748b" strokeWidth="0.9" />

        <path d={pathD} fill="none" stroke="#dc2626" strokeWidth="1.9" />

        {pts.map((p) => (
          <g key={p.label}>
            <circle cx={p.x} cy={p.y} r="3.4" fill="#ffffff" stroke="#dc2626" strokeWidth="1.6" />
            <text
              x={p.x}
              y={padT + chartH + 15}
              textAnchor="middle"
              fontSize="9.5"
              fill="#64748b"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>
      <div className="chart-scrollbar-mock" aria-hidden="true">
        <span className="chart-scrollbar-arrow left" />
        <span className="chart-scrollbar-track" />
        <span className="chart-scrollbar-arrow right" />
      </div>
    </div>
  );
}

export default function Analytics() {
  const [auditOpen, setAuditOpen] = useState(false);

  return (
    <>
      <section className="kpi-grid-5" aria-label="Analytics KPIs">
        <div className="kpi-card-analytics">
          <div className="kpi-compact-header">
            <div className="kpi-mini-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
              <Gauge size={13} strokeWidth={2.2} />
            </div>
            <span className="kpi-compact-label" style={{ marginTop: 4 }}>
              YARD UTILIZATION
            </span>
          </div>
          <div className="kpi-compact-value tabular-nums" style={{ color: '#2563eb' }}>
            39%
          </div>
          <div className="kpi-compact-sub">1044 / 2698 slots</div>
        </div>

        <div className="kpi-card-analytics">
          <div className="kpi-compact-header">
            <div className="kpi-mini-icon" style={{ background: '#dcfce7', color: '#10b981' }}>
              <CheckCircle2 size={13} strokeWidth={2.2} />
            </div>
            <span className="kpi-compact-label" style={{ marginTop: 4 }}>
              CHECK-INS
            </span>
          </div>
          <div className="kpi-compact-value tabular-nums" style={{ color: '#10b981' }}>
            6,155
          </div>
          <div className="kpi-compact-sub">All time</div>
        </div>

        <div className="kpi-card-analytics">
          <div className="kpi-compact-header">
            <div className="kpi-mini-icon" style={{ background: '#fef3c7', color: '#f59e0b' }}>
              <Truck size={13} strokeWidth={2.2} />
            </div>
            <span className="kpi-compact-label" style={{ marginTop: 4 }}>
              CHECK-OUTS
            </span>
          </div>
          <div className="kpi-compact-value tabular-nums" style={{ color: '#f59e0b' }}>
            5,111
          </div>
          <div className="kpi-compact-sub">All time</div>
        </div>

        <div className="kpi-card-analytics">
          <div className="kpi-compact-header">
            <div className="kpi-mini-icon" style={{ background: '#fee2e2', color: '#dc2626' }}>
              <AlertTriangle size={13} strokeWidth={2.2} />
            </div>
            <span className="kpi-compact-label" style={{ marginTop: 4 }}>
              OUT FOR ACTIVITY
            </span>
          </div>
          <div className="kpi-compact-value tabular-nums" style={{ color: '#dc2626' }}>
            2
          </div>
          <div className="kpi-compact-sub">Past return threshold</div>
        </div>

        <button className="kpi-card-audit" onClick={() => setAuditOpen(true)}>
          <div className="audit-top">
            <span>LOGS</span>
            <ClipboardList size={15} color="#94a3b8" />
          </div>
          <div>
            <div className="audit-title">Activity &amp; Audit</div>
            <div className="audit-sub">Full audit trail →</div>
          </div>
        </button>
      </section>

      <section className="analytics-row-2">
        <div className="card chart-card">
          <h3 className="chart-title">Vehicles by Model</h3>
          <p className="chart-sub">As of 24 Dec 2026</p>
          <VehiclesByModelChart />
        </div>

        <div className="card chart-card">
          <h3 className="chart-title">Check-ins vs Check-outs</h3>
          <p className="chart-sub">All time</p>
          <CheckInsVsCheckOutsChart />
        </div>
      </section>

      <section className="analytics-row-3">
        <div className="card chart-card">
          <h3 className="chart-title">Status Mix</h3>
          <p className="chart-sub">As of 24 Dec 2026</p>
          <StatusMixPie />
        </div>

        <div className="card chart-card">
          <h3 className="chart-title">Aging Distribution</h3>
          <p className="chart-sub">As of 24 Dec 2026</p>
          <AgingDistributionChart />
        </div>

        <div className="card chart-card">
          <h3 className="chart-title">Key Status</h3>
          <p className="chart-sub">Current</p>
          <KeyStatusDonut />
        </div>
      </section>

      <section className="analytics-row-2">
        <div className="card chart-card">
          <h3 className="chart-title">Yard Occupancy Trend</h3>
          <p className="chart-sub">Last 30 days</p>
          <OccupancyTrendChart />
        </div>

        <div className="card chart-card">
          <h3 className="chart-title">Dealer-wise Stock</h3>
          <p className="chart-sub">As of 24 Dec 2026</p>
          <div className="dealer-list">
            {DEALER_STOCK_DATA.map((d) => {
              const pct = Math.max(1.2, (d.count / 413) * 100);
              return (
                <div key={d.name}>
                  <div className="dealer-row-top">
                    <span className="dealer-name">{d.name}</span>
                    <span className="dealer-count tabular-nums">{d.count}</span>
                  </div>
                  <div className="dealer-bar-track">
                    <div
                      className="dealer-bar-fill"
                      style={{ width: `${pct}%`, background: d.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Modal
        open={auditOpen}
        title="Activity & Audit Trail"
        onClose={() => setAuditOpen(false)}
        wide
        footer={
          <button className="btn btn-outline" onClick={() => setAuditOpen(false)}>
            Close
          </button>
        }
      >
        {AUDIT_LOGS.map((log) => (
          <div
            key={log.id}
            style={{
              padding: '12px 14px',
              borderRadius: 10,
              border: '1px solid #eef1f5',
              background: '#fafbfd',
              display: 'flex',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>{log.action}</div>
              <div style={{ fontSize: 12.5, color: '#475569', marginTop: 2 }}>{log.detail}</div>
              <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 4 }}>By {log.user}</div>
            </div>
            <span style={{ fontSize: 11.5, color: '#94a3b8', whiteSpace: 'nowrap' }}>
              {log.time}
            </span>
          </div>
        ))}
      </Modal>
    </>
  );
}
