import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LayoutGrid, Car, CheckCircle2, Gauge } from 'lucide-react';
import Modal from '../components/Modal.jsx';
import { useAppState } from '../App.jsx';
import { YARD_PILL_ORDER } from '../data/mockData.js';

export default function YardMap() {
  const location = useLocation();
  const { yards, setYards, showToast } = useAppState();
  const [selectedYardId, setSelectedYardId] = useState(
    location.state?.yardId || 'banaswadi'
  );
  const [addLaneOpen, setAddLaneOpen] = useState(false);
  const [editingLane, setEditingLane] = useState(null);
  const [laneForm, setLaneForm] = useState({ badge: '', model: '', capacity: 20, occupied: 0 });

  const orderedYards = YARD_PILL_ORDER.map((id) => yards.find((y) => y.id === id)).filter(Boolean);
  const activeYard = yards.find((y) => y.id === selectedYardId) || orderedYards[0];

  const barColorForPct = (pct) => {
    if (pct >= 90) return '#ef4444';
    if (pct >= 75) return '#f59e0b';
    return '#10b981';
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

      <div className="legend-row">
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

        <div className="yard-bar-track">
          <div
            className="yard-bar-fill"
            style={{
              width: `${activeYard.pct}%`,
              background: '#ef4444',
            }}
          />
        </div>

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
                    onClick={() => {
                      setEditingLane(lane);
                      setLaneForm({
                        badge: lane.badge,
                        model: lane.model,
                        capacity: lane.capacity,
                        occupied: lane.occupied,
                      });
                      setAddLaneOpen(true);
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

                <div className="lane-bar-track">
                  <div
                    className="lane-bar-fill"
                    style={{ width: `${Math.min(100, pct)}%`, background: dotColor }}
                  />
                </div>

                <div className="lane-avail tabular-nums">{avail} available</div>
              </div>
            );
          })}
        </div>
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
