import React, { useState } from 'react';
import { X } from 'lucide-react';
import VehicleTypeBadge from './VehicleTypeBadge.jsx';

const MODEL_OPTIONS = [
  'INNOVA',
  'INNOVA HYCROSS',
  'INNOVA CRYSTA',
  'FORTUNER',
  'URBAN CRUISER HYRYDER',
  'URBAN CRUISER TAISOR',
  'URBAN CRUISER EBELLA',
  'TOYOTA GLANZA',
  'TOYOTA RUMION',
  'HILUX',
  'NEW CAMRY',
  'VELLFIRE',
  'LAND CRUISER',
];

const VEHICLE_TYPES = ['New', 'Used', 'Test Drive'];

export default function VehicleIdentifyModal({ open, onClose, onAddVehicle }) {
  const [type, setType] = useState('New');
  const [chassis, setChassis] = useState('');
  const [regNo, setRegNo] = useState('');
  const [model, setModel] = useState('');
  const [colour, setColour] = useState('');

  if (!open) return null;

  const trimmedChassis = chassis.trim().toUpperCase();
  const canSubmit = trimmedChassis.length > 0 && model !== '';

  const resetAndClose = () => {
    setType('New');
    setChassis('');
    setRegNo('');
    setModel('');
    setColour('');
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    onAddVehicle({
      chassis: trimmedChassis,
      type,
      regNo: type === 'New' ? null : regNo.trim().toUpperCase() || null,
      odometer: type === 'New' ? '0 km' : '—',
      refNo: 'Pending GRN',
      model: model.toUpperCase(),
      color: (colour.trim() || 'PLATINUM WHITE PEARL').toUpperCase(),
      colorDot: '#cbd5e1',
      branch: 'Hosur Road Stock Yard',
      yard: '—',
      lane: '—',
      keyNo: '—',
      keyColor: null,
      keyColorDot: null,
      status: 'Ordered',
      aging: '0d',
      agingDays: 0,
    });
    resetAndClose();
  };

  return (
    <div className="modal-backdrop" onMouseDown={resetAndClose}>
      <div
        className="add-veh-modal"
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Add Vehicle"
      >
        <div className="add-veh-head">
          <div>
            <h3 className="add-veh-title">Add Vehicle</h3>
            <p className="add-veh-sub">
              Adds an expected vehicle as <strong>Ordered</strong>. GRN details fill in on the next
              Excel upload matching this chassis.
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={resetAndClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="add-veh-form">
          <div className="form-field">
            <label>Vehicle Type</label>
            <div className="add-veh-types">
              {VEHICLE_TYPES.map((t) => {
                const active = type === t;
                return (
                  <button
                    key={t}
                    type="button"
                    className={`add-veh-type-btn ${active ? `active type-${t.toLowerCase().replace(' ', '-')}` : ''}`}
                    onClick={() => setType(t)}
                  >
                    <VehicleTypeBadge type={t} compact />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="add-chassis-input">Chassis Number</label>
            <input
              id="add-chassis-input"
              type="text"
              maxLength={17}
              placeholder="e.g. MBJUYMK1STC117284"
              value={chassis}
              onChange={(e) => setChassis(e.target.value.toUpperCase())}
              className="add-veh-chassis-input"
              autoFocus
            />
            <span className="add-veh-char-count">
              17 characters ({trimmedChassis.length}/17)
            </span>
          </div>

          {type !== 'New' && (
            <div className="form-field">
              <label htmlFor="add-reg-input">Registration Plate</label>
              <input
                id="add-reg-input"
                type="text"
                placeholder={type === 'Test Drive' ? 'e.g. KA 01 TD 4410' : 'e.g. KA 03 MN 4821'}
                value={regNo}
                onChange={(e) => setRegNo(e.target.value.toUpperCase())}
              />
            </div>
          )}

          <div className="form-field">
            <label htmlFor="add-model-select">Model</label>
            <select
              id="add-model-select"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              style={!model ? { color: '#94a3b8' } : undefined}
            >
              <option value="">Select a model...</option>
              {MODEL_OPTIONS.map((m) => (
                <option key={m} value={m} style={{ color: '#0f172a' }}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="add-colour-input">Colour</label>
            <input
              id="add-colour-input"
              type="text"
              placeholder="e.g. Attitude Black"
              value={colour}
              onChange={(e) => setColour(e.target.value)}
            />
          </div>

          <div className="add-veh-actions">
            <button type="button" className="btn btn-outline" onClick={resetAndClose}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className={`btn ${canSubmit ? 'btn-danger' : 'btn-soft-coral'}`}
              style={!canSubmit ? { opacity: 0.9, cursor: 'not-allowed' } : undefined}
            >
              Add Vehicle
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
