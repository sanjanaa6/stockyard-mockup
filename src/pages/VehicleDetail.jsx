import React, { useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  Camera,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Maximize2,
  Upload,
  X,
} from 'lucide-react';
import Modal from '../components/Modal.jsx';
import LogMovementModal from '../components/LogMovementModal.jsx';
import VehicleTypeBadge from '../components/VehicleTypeBadge.jsx';
import { useAppState } from '../App.jsx';

const DEFAULT_MOVEMENTS = [
  {
    id: 1,
    time: 'Dec 24, 03:54 PM',
    title: 'Checked in — TKM new stock',
    location: 'Hosur Road Stock Yard · Yard 1',
    person: 'Pradeep',
  },
  {
    id: 2,
    time: 'Dec 24, 12:27 PM',
    title: 'Checked out — Move to other branch',
    location: 'KP ROAD · Kp road show room',
    subNote: '→ Moving to Hosur Road Stock Yard',
    driver: 'Driver: ARUN KUMAR N (9538933993)',
    person: 'Mintu Rabha',
  },
  {
    id: 3,
    time: 'Dec 24, 06:12 AM',
    title: 'Checked in — TKM new stock',
    location: 'KP ROAD · Kp road show room',
    person: 'Pramod s',
  },
];

const DEFAULT_INSPECTION_PHOTOS = [
  {
    side: 'front',
    label: 'Front',
    guide: 'Full front bumper, grille, windshield & mirrors',
    src: '/inspection/innova-front.jpg',
    capturedAt: 'Dec 24, 03:52 PM',
    inspector: 'Pradeep',
  },
  {
    side: 'rear',
    label: 'Rear',
    guide: 'Full rear bumper, taillights & tailgate',
    src: '/inspection/innova-rear.jpg',
    capturedAt: 'Dec 24, 03:52 PM',
    inspector: 'Pradeep',
  },
  {
    side: 'left',
    label: 'Left',
    guide: 'Driver side profile, doors, fenders & wheels',
    src: '/inspection/innova-left.jpg',
    capturedAt: 'Dec 24, 03:53 PM',
    inspector: 'Pradeep',
  },
  {
    side: 'right',
    label: 'Right',
    guide: 'Passenger side profile, doors, fenders & wheels',
    src: '/inspection/innova-right.jpg',
    capturedAt: 'Dec 24, 03:53 PM',
    inspector: 'Pradeep',
  },
];

export default function VehicleDetail() {
  const navigate = useNavigate();
  const { chassis } = useParams();
  const { vehicles, yards, movements, showToast } = useAppState();
  const fileInputRef = useRef(null);

  const vehicle =
    vehicles.find((v) => v.chassis === chassis) ||
    vehicles[0];

  const vehicleMovements = movements.filter((m) => m.chassis === vehicle.chassis);
  const displayMovements =
    vehicleMovements.length > 0
      ? vehicleMovements.map((m) => ({
          id: m.id,
          time: m.time,
          title: `${m.moveType}${m.note ? ` — ${m.note}` : ''}`,
          location: `${m.fromYard} · Lane ${m.fromLane}${m.fromBay && m.fromBay !== '—' ? ` (${m.fromBay})` : ''}`,
          subNote: `→ ${m.toYard} · Lane ${m.toLane}${m.toBay && m.toBay !== '—' ? ` (${m.toBay})` : ''}`,
          driver: m.driverName ? `Driver: ${m.driverName}${m.driverPhone && m.driverPhone !== '—' ? ` (${m.driverPhone})` : ''}` : null,
          person: m.user,
        }))
      : DEFAULT_MOVEMENTS;

  const statusPillCls =
    vehicle.status === 'In Yard'
      ? 'status-in-yard'
      : vehicle.status === 'Ordered'
      ? 'status-ordered'
      : 'status-in-transit';

  const [activeTab, setActiveTab] = useState('overview');
  const [photos, setPhotos] = useState(DEFAULT_INSPECTION_PHOTOS);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [uploadTargetSide, setUploadTargetSide] = useState(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [modalMode, setModalMode] = useState(null);
  const [targetYard, setTargetYard] = useState(vehicle.yard);
  const [targetLane, setTargetLane] = useState(vehicle.lane);

  const activePhoto = photos[activePhotoIdx];
  const capturedCount = photos.filter((p) => Boolean(p.src)).length;

  const triggerUpload = (side) => {
    setUploadTargetSide(side);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !uploadTargetSide) return;
    const objectUrl = URL.createObjectURL(file);
    const nowLabel = 'Dec 24, Just now';
    setPhotos((prev) =>
      prev.map((p) =>
        p.side === uploadTargetSide
          ? { ...p, src: objectUrl, capturedAt: nowLabel, inspector: 'Test Admin (Web)' }
          : p
      )
    );
    showToast(`Updated ${uploadTargetSide.toUpperCase()} inspection photo`);
  };

  const prevPhoto = () =>
    setActivePhotoIdx((i) => (i - 1 + photos.length) % photos.length);
  const nextPhoto = () =>
    setActivePhotoIdx((i) => (i + 1) % photos.length);

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {/* Exact Vehicle Detail Header */}
      <header className="vd-header">
        <div className="vd-header-left">
          <button
            className="vd-back-btn"
            onClick={() => navigate('/inventory')}
            aria-label="Back to Inventory"
          >
            <ArrowLeft size={16} strokeWidth={2} />
          </button>
          <div>
            <h1 className="vd-title">{vehicle.model}</h1>
            <p className="vd-vin">VIN: {vehicle.chassis}</p>
          </div>
        </div>

        <div className="vd-header-actions">
          <button
            className="btn btn-outline"
            style={{ height: 36, padding: '0 14px', fontSize: 12.8 }}
            onClick={() => setModalMode('edit')}
          >
            <Pencil size={13.5} /> Edit
          </button>
          <button
            className="btn vd-btn-transfer"
            style={{ height: 36, padding: '0 14px', fontSize: 12.8 }}
            onClick={() => setModalMode('transfer')}
          >
            <ArrowLeftRight size={13.5} /> Transfer
          </button>
          <button
            className="btn btn-danger"
            style={{ height: 36, padding: '0 15px', fontSize: 12.8 }}
            onClick={() => setModalMode('move')}
          >
            <ArrowLeftRight size={13.5} /> Move Vehicle
          </button>
        </div>
      </header>

      <div className="vd-body">
        <div className="vd-grid">
          {/* LEFT COLUMN */}
          <div className="vd-main-col">
            {/* Guided 4-Side Photo Showcase */}
            <div className="vd-photo-card">
              <div className="vd-photo-stage">
                <img
                  src={activePhoto.src}
                  alt={`${vehicle.model} ${activePhoto.label} view`}
                  className="vd-photo-main-img"
                  onClick={() => setLightboxOpen(true)}
                />

                {/* Top-left Status Pills matching screenshot */}
                <div className="vd-photo-badges-tl">
                  <span className={`status-pill ${statusPillCls}`}>{vehicle.status}</span>
                  <span className="status-pill vd-aging-pill">
                    {vehicle.agingDays} days aging
                  </span>
                  <VehicleTypeBadge type={vehicle.type || 'New'} />
                </div>

                {/* Top-right Check-in Photo Counter */}
                <div className="vd-photo-badges-tr">
                  <span className="vd-inspection-chip">
                    <Camera size={12} /> {capturedCount}/4 Check-in Photos
                  </span>
                  <button
                    className="vd-zoom-btn"
                    onClick={() => setLightboxOpen(true)}
                    title="Expand photo"
                    aria-label="Expand photo"
                  >
                    <Maximize2 size={13} />
                  </button>
                </div>

                {/* Prev / Next arrows */}
                <button
                  className="vd-carousel-btn left"
                  onClick={prevPhoto}
                  aria-label="Previous angle"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  className="vd-carousel-btn right"
                  onClick={nextPhoto}
                  aria-label="Next angle"
                >
                  <ChevronRight size={16} />
                </button>

                {/* Bottom-left current angle pill */}
                <div className="vd-angle-pill">
                  <strong>{activePhoto.label}</strong>
                  <span>· {activePhoto.capturedAt} · {activePhoto.inspector}</span>
                </div>

                {/* Bottom-right Location Pin Pill matching screenshot */}
                <div className="vd-location-pill">
                  <MapPin size={12} color="#f43f5e" />
                  <span>
                    {vehicle.yard}, {vehicle.lane}
                  </span>
                </div>
              </div>

              {/* Guided 4-Side Thumbnail Strip */}
              <div className="vd-thumb-strip">
                {photos.map((p, idx) => (
                  <button
                    key={p.side}
                    type="button"
                    className={`vd-thumb-item ${idx === activePhotoIdx ? 'active' : ''}`}
                    onClick={() => setActivePhotoIdx(idx)}
                  >
                    <div className="vd-thumb-img-wrap">
                      <img src={p.src} alt={`${p.label} inspection thumbnail`} />
                      <span className="vd-thumb-check" title="Captured at check-in">
                        <Check size={10} strokeWidth={3} />
                      </span>
                    </div>
                    <div className="vd-thumb-meta">
                      <span className="vd-thumb-label">{p.label}</span>
                      <span className="vd-thumb-status">Captured</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Tabbed Info Card */}
            <div className="card vd-tabs-card">
              <div className="vd-tabs-bar" role="tablist">
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'movement', label: 'Movement History' },
                  { id: 'logistics', label: 'Logistics' },
                  { id: 'inspection', label: 'Photo Inspection (4/4)' },
                ].map((t) => (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={activeTab === t.id}
                    className={`vd-tab-btn ${activeTab === t.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="vd-tab-panel">
                {activeTab === 'overview' && (
                  <div className="vd-overview-grid">
                    <div>
                      <h3 className="vd-panel-title">Movement History</h3>
                      <div className="vd-timeline">
                        {displayMovements.map((m) => (
                          <div key={m.id} className="vd-timeline-item">
                            <span className="vd-timeline-dot" />
                            <div className="vd-timeline-time">{m.time}</div>
                            <div className="vd-timeline-title">{m.title}</div>
                            <div className="vd-timeline-meta">{m.location}</div>
                            {m.subNote && <div className="vd-timeline-sub">{m.subNote}</div>}
                            {m.driver && <div className="vd-timeline-meta">{m.driver}</div>}
                            <div className="vd-timeline-person">{m.person}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="vd-panel-title">Summary</h3>
                      <div className="vd-summary-stack">
                        <div className="vd-summary-box">
                          <div className="vd-summary-label">ARRIVAL DATE</div>
                          <div className="vd-summary-value tabular-nums">12/24/2026</div>
                        </div>
                        <div className="vd-summary-box">
                          <div className="vd-summary-label">GRN NUMBER</div>
                          <div className="vd-summary-value tabular-nums">GRN261003344</div>
                        </div>
                        <div className="vd-summary-box">
                          <div className="vd-summary-label">INVOICE NO.</div>
                          <div className="vd-summary-value tabular-nums">9326006489</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'movement' && (
                  <div>
                    <h3 className="vd-panel-title">Complete Movement History</h3>
                    <div className="vd-timeline" style={{ marginTop: 14 }}>
                      {displayMovements.map((m) => (
                        <div key={m.id} className="vd-timeline-item">
                          <span className="vd-timeline-dot" />
                          <div className="vd-timeline-time">{m.time}</div>
                          <div className="vd-timeline-title">{m.title}</div>
                          <div className="vd-timeline-meta">{m.location}</div>
                          {m.subNote && <div className="vd-timeline-sub">{m.subNote}</div>}
                          {m.driver && <div className="vd-timeline-meta">{m.driver}</div>}
                          <div className="vd-timeline-person">{m.person}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'logistics' && (
                  <div className="vd-summary-grid-2">
                    <div className="vd-summary-box">
                      <div className="vd-summary-label">LAST DRIVER</div>
                      <div className="vd-summary-value">ARUN KUMAR N</div>
                    </div>
                    <div className="vd-summary-box">
                      <div className="vd-summary-label">DRIVER MOBILE</div>
                      <div className="vd-summary-value tabular-nums">9538933993</div>
                    </div>
                    <div className="vd-summary-box">
                      <div className="vd-summary-label">SOURCE BRANCH</div>
                      <div className="vd-summary-value">KP ROAD · Kp road show room</div>
                    </div>
                    <div className="vd-summary-box">
                      <div className="vd-summary-label">DISPATCH / GRN</div>
                      <div className="vd-summary-value tabular-nums">GRN261003344</div>
                    </div>
                  </div>
                )}

                {activeTab === 'inspection' && (
                  <div>
                    <div className="vd-inspection-header">
                      <div>
                        <h3 className="vd-panel-title" style={{ marginBottom: 2 }}>
                          Guided 4-Side Check-in Photo Inspection
                        </h3>
                        <p style={{ margin: 0, fontSize: 12.2, color: '#64748b' }}>
                          Front, Rear, Left, and Right photos captured during vehicle check-in.
                        </p>
                      </div>
                      <span className="status-pill status-in-yard">
                        <CheckCircle2 size={12} style={{ marginRight: 4 }} />
                        4 / 4 Verified
                      </span>
                    </div>

                    <div className="vd-inspection-grid">
                      {photos.map((p, idx) => (
                        <div key={p.side} className="vd-inspection-card">
                          <div className="vd-inspection-img-box">
                            <img
                              src={p.src}
                              alt={`${vehicle.model} ${p.label} check-in`}
                              onClick={() => {
                                setActivePhotoIdx(idx);
                                setLightboxOpen(true);
                              }}
                            />
                            <span className="vd-side-tag">{p.label}</span>
                          </div>
                          <div className="vd-inspection-card-foot">
                            <div>
                              <div className="vd-inspection-guide">{p.guide}</div>
                              <div className="vd-inspection-meta">
                                {p.capturedAt} · by {p.inspector}
                              </div>
                            </div>
                            <button
                              className="btn-edit-sm"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                              onClick={() => triggerUpload(p.side)}
                            >
                              <Upload size={11.5} /> Replace
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <aside className="vd-side-col">
            {/* Key Specifications */}
            <div className="card vd-side-card">
              <h3 className="vd-side-title">Key Specifications</h3>
              <div className="vd-spec-list">
                <div className="vd-spec-row">
                  <span>Vehicle Type</span>
                  <VehicleTypeBadge type={vehicle.type || 'New'} />
                </div>
                <div className="vd-spec-row">
                  <span>Chassis No.</span>
                  <strong className="tabular-nums">{vehicle.chassis}</strong>
                </div>
                {vehicle.regNo && (
                  <div className="vd-spec-row">
                    <span>Reg. Plate</span>
                    <strong className="tabular-nums">{vehicle.regNo}</strong>
                  </div>
                )}
                {vehicle.odometer && (
                  <div className="vd-spec-row">
                    <span>Odometer</span>
                    <strong className="tabular-nums">{vehicle.odometer}</strong>
                  </div>
                )}
                <div className="vd-spec-row">
                  <span>Color</span>
                  <strong>{vehicle.color}</strong>
                </div>
                <div className="vd-spec-row">
                  <span>Int. Colour</span>
                  <strong>BLACK</strong>
                </div>
                <div className="vd-spec-row">
                  <span>Dealer</span>
                  <strong>NANDI - HOSUR ROAD</strong>
                </div>
              </div>
            </div>

            {/* Damage Status Banner */}
            <div className="vd-damage-banner">
              <Check size={14} strokeWidth={2.5} />
              <span>No damage</span>
            </div>

            {/* Key Management Card */}
            <div className="card vd-side-card">
              <h3 className="vd-side-title">Key Management</h3>
              <div className="vd-key-tag-box">
                <div className="vd-summary-label">ASSIGNED TAG</div>
                <div className="vd-key-tag-val">
                  <span
                    className="color-dot"
                    style={{ background: vehicle.keyColorDot || '#2563eb' }}
                  />
                  <strong>{vehicle.keyColor || 'BLUE'}</strong>
                  <span className="vd-key-num">#{vehicle.keyNo}</span>
                </div>
              </div>
              <div className="vd-spec-list" style={{ marginTop: 12 }}>
                <div className="vd-spec-row" style={{ borderBottom: 'none', padding: '5px 0' }}>
                  <span>Key Status</span>
                  <span className="status-pill status-in-yard">Received</span>
                </div>
                <div className="vd-spec-row" style={{ borderBottom: 'none', padding: '5px 0' }}>
                  <span>Storage Slot</span>
                  <strong>C2</strong>
                </div>
              </div>
            </div>

            {/* Current Location Card */}
            <div className="card vd-side-card">
              <h3 className="vd-side-title">Current Location</h3>
              <div className="vd-loc-grid">
                <div className="vd-loc-box">
                  <div className="vd-loc-lbl">BRANCH</div>
                  <div className="vd-loc-val">{vehicle.branch}</div>
                </div>
                <div className="vd-loc-box">
                  <div className="vd-loc-lbl">YARD</div>
                  <div className="vd-loc-val">{vehicle.yard}</div>
                </div>
                <div className="vd-loc-box">
                  <div className="vd-loc-lbl">LANE</div>
                  <div className="vd-loc-val">{vehicle.lane}</div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Lightbox Modal for full-size photo inspection */}
      {lightboxOpen && (
        <div className="modal-backdrop" onMouseDown={() => setLightboxOpen(false)}>
          <div
            className="vd-lightbox"
            onMouseDown={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="vd-lightbox-head">
              <div>
                <strong>
                  {vehicle.model} — {activePhoto.label} View
                </strong>
                <span style={{ color: '#94a3b8', fontSize: 12, marginLeft: 10 }}>
                  {activePhoto.capturedAt} · Inspector: {activePhoto.inspector}
                </span>
              </div>
              <button
                className="modal-close"
                style={{ color: '#fff' }}
                onClick={() => setLightboxOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <img
              src={activePhoto.src}
              alt={`${vehicle.model} ${activePhoto.label} large`}
              className="vd-lightbox-img"
            />
            <div className="vd-lightbox-foot">
              {photos.map((p, idx) => (
                <button
                  key={p.side}
                  className={`vd-lightbox-tab ${idx === activePhotoIdx ? 'active' : ''}`}
                  onClick={() => setActivePhotoIdx(idx)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Real Movement / Transfer Modal */}
      <LogMovementModal
        open={modalMode === 'transfer' || modalMode === 'move'}
        onClose={() => setModalMode(null)}
        initialVehicle={vehicle}
        defaultMoveType={modalMode === 'transfer' ? 'Branch Transfer' : 'Bay Move'}
      />

      {/* Edit Vehicle Spec Modal */}
      <Modal
        open={modalMode === 'edit'}
        title={`Edit ${vehicle.model}`}
        onClose={() => setModalMode(null)}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setModalMode(null)}>
              Cancel
            </button>
            <button
              className="btn btn-danger"
              onClick={() => {
                setModalMode(null);
                showToast('Vehicle specifications saved');
              }}
            >
              Save Changes
            </button>
          </>
        }
      >
        <div className="form-field">
          <label>Chassis No.</label>
          <input type="text" value={vehicle.chassis} readOnly />
        </div>
        <div className="form-field">
          <label>Current Yard</label>
          <select value={targetYard} onChange={(e) => setTargetYard(e.target.value)}>
            {yards.map((y) => (
              <option key={y.id} value={y.name}>
                {y.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>Current Lane</label>
          <input
            type="text"
            value={targetLane}
            onChange={(e) => setTargetLane(e.target.value)}
          />
        </div>
      </Modal>
    </>
  );
}
