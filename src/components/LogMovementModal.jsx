import React, { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import Modal from './Modal.jsx';
import { useAppState } from '../App.jsx';
import { DRIVERS_DATA } from '../data/mockData.js';

const MOVE_TYPES = ['Bay Move', 'Yard Transfer', 'Branch Transfer'];

export default function LogMovementModal({
  open,
  onClose,
  initialVehicle = null,
  defaultMoveType = 'Bay Move',
}) {
  const { vehicles, yards, logMovement, showToast } = useAppState();

  const [chassis, setChassis] = useState(initialVehicle?.chassis || vehicles[0]?.chassis || '');
  const [moveType, setMoveType] = useState(defaultMoveType);
  const [toYard, setToYard] = useState(initialVehicle?.yard || yards[0]?.name || 'Yard 1');
  const [toLane, setToLane] = useState('B');
  const [toBay, setToBay] = useState('LB-04');
  const [driverName, setDriverName] = useState(DRIVERS_DATA[0]?.name || 'Manoj Kumar');
  const [user, setUser] = useState('Test Admin (Web)');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (open) {
      const v = initialVehicle || vehicles[0];
      setChassis(v?.chassis || '');
      setMoveType(defaultMoveType);
      setToYard(v?.yard && v.yard !== '—' ? v.yard : yards[0]?.name || 'Yard 1');
      setToLane(v?.lane && v.lane !== '—' ? v.lane : 'A');
      setToBay('LA-05');
      setDriverName(DRIVERS_DATA[0]?.name || 'Manoj Kumar');
      setUser('Test Admin (Web)');
      setNote('');
    }
  }, [open, initialVehicle, defaultMoveType, vehicles, yards]);

  const selectedVehicle = vehicles.find((v) => v.chassis === chassis) || initialVehicle || vehicles[0];
  const destYardObj = yards.find((y) => y.name === toYard);
  const selectedDriver = DRIVERS_DATA.find((d) => d.name === driverName);

  const handleSubmit = () => {
    if (!selectedVehicle) return;
    logMovement({
      chassis: selectedVehicle.chassis,
      model: selectedVehicle.model,
      moveType,
      fromBranch: selectedVehicle.branch,
      fromYard: selectedVehicle.yard,
      fromLane: selectedVehicle.lane,
      fromBay: selectedVehicle.bay || '—',
      toBranch: destYardObj?.branch || selectedVehicle.branch,
      toYard,
      toLane: toLane.trim() || 'A',
      toBay: toBay.trim() || '—',
      driverName,
      driverPhone: selectedDriver?.phone || '—',
      user: user.trim() || 'Test Admin (Web)',
      note: note.trim() || `${moveType} logged`,
    });
    showToast(`${moveType} logged for ${selectedVehicle.model}`);
    onClose();
  };

  return (
    <Modal
      open={open}
      wide
      title="Log Vehicle Movement / Transfer"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={handleSubmit}>
            Save {moveType}
          </button>
        </>
      }
    >
      <div className="vid-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="form-field">
          <label>Vehicle (Chassis / Model)</label>
          <select
            value={chassis}
            onChange={(e) => setChassis(e.target.value)}
            disabled={Boolean(initialVehicle)}
          >
            {vehicles.map((v) => (
              <option key={v.chassis} value={v.chassis}>
                {v.model} — {v.chassis}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label>Movement Type</label>
          <select value={moveType} onChange={(e) => setMoveType(e.target.value)}>
            {MOVE_TYPES.map((mt) => (
              <option key={mt} value={mt}>
                {mt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Live From → To Preview */}
      {selectedVehicle && (
        <div className="mv-route-preview">
          <div className="mv-route-box">
            <div className="mv-route-lbl">FROM (CURRENT)</div>
            <div className="mv-route-val">{selectedVehicle.yard}</div>
            <div className="mv-route-sub">
              {selectedVehicle.branch} · Lane {selectedVehicle.lane}
            </div>
          </div>
          <ArrowRight size={18} color="#dc2626" style={{ flexShrink: 0 }} />
          <div className="mv-route-box target">
            <div className="mv-route-lbl">TO (DESTINATION)</div>
            <div className="mv-route-val">{toYard}</div>
            <div className="mv-route-sub">
              {destYardObj?.branch || selectedVehicle.branch} · Lane {toLane || '—'} · Bay {toBay || '—'}
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.85fr 0.85fr', gap: 11 }}>
        <div className="form-field">
          <label>Destination Yard</label>
          <select value={toYard} onChange={(e) => setToYard(e.target.value)}>
            {yards.map((y) => (
              <option key={y.id} value={y.name}>
                {y.name} ({y.branch})
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label>Lane / Zone</label>
          <input
            type="text"
            placeholder="e.g. B"
            value={toLane}
            onChange={(e) => setToLane(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label>Bay Code</label>
          <input
            type="text"
            placeholder="e.g. LB-04"
            value={toBay}
            onChange={(e) => setToBay(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="form-field">
          <label>Assigned Driver</label>
          <select value={driverName} onChange={(e) => setDriverName(e.target.value)}>
            {DRIVERS_DATA.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name} ({d.phone})
              </option>
            ))}
            <option value="ARUN KUMAR N">ARUN KUMAR N (9538933993)</option>
          </select>
        </div>

        <div className="form-field">
          <label>Logged By (User)</label>
          <input
            type="text"
            value={user}
            onChange={(e) => setUser(e.target.value)}
          />
        </div>
      </div>

      <div className="form-field">
        <label>Reason / Notes (Optional)</label>
        <input
          type="text"
          placeholder="e.g. Moved after PDI wash, branch dispatch, customer test drive..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
    </Modal>
  );
}
