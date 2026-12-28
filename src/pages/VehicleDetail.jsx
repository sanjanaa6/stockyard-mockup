import React, { useState, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  ArrowLeftRight,
  Check,
  Camera,
  MapPin,
  Upload,
  X,
  AlertTriangle,
  MessageSquarePlus,
  Send,
  Building2,
  Clock,
  User,
  Gauge,
  Plus,
  Image as ImageIcon,
  ClipboardCheck,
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

const SIDES = [
  { side: 'front', label: 'Front', src: '/inspection/innova-front.jpg' },
  { side: 'rear', label: 'Rear', src: '/inspection/innova-rear.jpg' },
  { side: 'left', label: 'Left', src: '/inspection/innova-left.jpg' },
  { side: 'right', label: 'Right', src: '/inspection/innova-right.jpg' },
];

const INITIAL_INSPECTIONS = [
  {
    id: 'INS-204',
    eventLabel: 'Branch Transfer Check-in',
    isLatest: true,
    branch: 'Hosur Road Stock Yard',
    yard: 'Yard 1',
    lane: 'A',
    timestamp: 'Dec 24, 03:54 PM',
    inspector: 'Pradeep',
    odometer: '28 km',
    photos: SIDES.map((s) => ({ ...s })),
    comments: [
      {
        id: 'c-204-1',
        angle: 'Rear',
        isDamage: true,
        text: 'Minor hairline scratch noticed on rear bumper left corner after transit from KP ROAD.',
        author: 'Pradeep',
        time: 'Dec 24, 03:55 PM',
      },
      {
        id: 'c-204-2',
        angle: 'General',
        isDamage: false,
        text: 'All 4 sides captured cleanly. Windshield and interiors OK.',
        author: 'Pradeep',
        time: 'Dec 24, 03:56 PM',
      },
    ],
  },
  {
    id: 'INS-198',
    eventLabel: 'Initial OEM Check-in',
    isLatest: false,
    branch: 'KP ROAD',
    yard: 'Kp road show room',
    lane: 'Show room front',
    timestamp: 'Dec 24, 06:12 AM',
    inspector: 'Pramod s',
    odometer: '12 km',
    photos: SIDES.map((s) => ({ ...s })),
    comments: [
      {
        id: 'c-198-1',
        angle: 'General',
        isDamage: false,
        text: 'Received fresh from OEM carrier. No dents, scratches, or paint issues observed.',
        author: 'Pramod s',
        time: 'Dec 24, 06:15 AM',
      },
    ],
  },
];

const ANGLE_OPTIONS = ['General', 'Front', 'Rear', 'Left', 'Right'];

export default function VehicleDetail() {
  const navigate = useNavigate();
  const { chassis } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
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

  const VALID_TABS = ['overview', 'movement', 'logistics', 'inspection'];
  const urlTab = searchParams.get('tab');
  const activeTab = VALID_TABS.includes(urlTab) ? urlTab : 'overview';

  const setActiveTab = (nextTab) => {
    const next = new URLSearchParams(searchParams);
    if (nextTab === 'overview') next.delete('tab');
    else next.set('tab', nextTab);
    setSearchParams(next, { replace: true });
  };

  const [inspections, setInspections] = useState(INITIAL_INSPECTIONS);
  const [uploadTarget, setUploadTarget] = useState(null); // { insId, side }
  const [lightboxState, setLightboxState] = useState(null); // { insId, photoIdx }
  const [modalMode, setModalMode] = useState(null); // 'edit' | 'transfer' | 'move' | 'new-inspection'
  const [targetYard, setTargetYard] = useState(vehicle.yard);
  const [targetLane, setTargetLane] = useState(vehicle.lane);

  // Per-inspection comment composer state
  const [commentDrafts, setCommentDrafts] = useState({});
  const [newInsForm, setNewInsForm] = useState({
    yard: vehicle.yard !== '—' ? vehicle.yard : yards[0]?.name || 'Yard 1',
    lane: vehicle.lane !== '—' ? vehicle.lane : 'A',
    inspector: 'Test Admin (Web)',
    odometer: '42 km',
    angle: 'General',
    isDamage: false,
    comment: '',
  });

  const totalDamageCount = inspections.reduce(
    (sum, ins) => sum + ins.comments.filter((c) => c.isDamage).length,
    0
  );

  const triggerUpload = (insId, side) => {
    setUploadTarget({ insId, side });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !uploadTarget) return;
    const objectUrl = URL.createObjectURL(file);
    setInspections((prev) =>
      prev.map((ins) =>
        ins.id === uploadTarget.insId
          ? {
              ...ins,
              photos: ins.photos.map((p) =>
                p.side === uploadTarget.side ? { ...p, src: objectUrl } : p
              ),
            }
          : ins
      )
    );
    showToast(`Updated ${uploadTarget.side.toUpperCase()} photo`);
  };

  const getDraft = (insId) =>
    commentDrafts[insId] || { open: false, text: '', angle: 'General', isDamage: false };

  const updateDraft = (insId, patch) => {
    setCommentDrafts((prev) => ({
      ...prev,
      [insId]: { ...getDraft(insId), ...patch },
    }));
  };

  const submitComment = (insId) => {
    const draft = getDraft(insId);
    const text = draft.text.trim();
    if (!text) return;
    const now = new Date();
    const timeStr = `${now.toLocaleString('en-US', { month: 'short' })} ${now.getDate()}, ${now.toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}`;
    setInspections((prev) =>
      prev.map((ins) =>
        ins.id === insId
          ? {
              ...ins,
              comments: [
                ...ins.comments,
                {
                  id: `c-${Date.now()}`,
                  angle: draft.angle,
                  isDamage: draft.isDamage,
                  text,
                  author: 'Test Admin (Web)',
                  time: timeStr,
                },
              ],
            }
          : ins
      )
    );
    updateDraft(insId, { text: '', angle: 'General', isDamage: false, open: false });
    showToast(draft.isDamage ? 'Damage comment recorded' : 'Inspection comment added');
  };

  const handleCreateInspection = () => {
    const yardObj = yards.find((y) => y.name === newInsForm.yard);
    const now = new Date();
    const timeStr = `${now.toLocaleString('en-US', { month: 'short' })} ${now.getDate()}, ${now.toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}`;
    const newEntry = {
      id: `INS-${Math.floor(210 + Math.random() * 700)}`,
      eventLabel: 'Branch Transfer Check-in',
      isLatest: true,
      branch: yardObj?.branch || vehicle.branch,
      yard: newInsForm.yard,
      lane: newInsForm.lane.trim() || 'A',
      timestamp: timeStr,
      inspector: newInsForm.inspector.trim() || 'Test Admin (Web)',
      odometer: newInsForm.odometer.trim() || '—',
      photos: SIDES.map((s) => ({ ...s })),
      comments: newInsForm.comment.trim()
        ? [
            {
              id: `c-${Date.now()}`,
              angle: newInsForm.angle,
              isDamage: newInsForm.isDamage,
              text: newInsForm.comment.trim(),
              author: newInsForm.inspector.trim() || 'Test Admin (Web)',
              time: timeStr,
            },
          ]
        : [],
    };

    setInspections((prev) => [
      newEntry,
      ...prev.map((ins) => ({ ...ins, isLatest: false })),
    ]);
    setModalMode(null);
    setNewInsForm((f) => ({ ...f, comment: '', isDamage: false, angle: 'General' }));
    setActiveTab('inspection');
    showToast(`Check-in inspection logged at ${newEntry.yard}`);
  };

  const activeLightboxIns = lightboxState
    ? inspections.find((ins) => ins.id === lightboxState.insId)
    : null;
  const activeLightboxPhoto = activeLightboxIns
    ? activeLightboxIns.photos[lightboxState.photoIdx]
    : null;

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
            {/* Clean Minimal Vehicle Hero Placeholder (No inline photos) */}
            <div className="vd-hero-placeholder">
              <div className="vd-photo-badges-tl">
                <span className={`status-pill ${statusPillCls}`}>{vehicle.status}</span>
                <span className="status-pill vd-aging-pill">
                  {vehicle.agingDays} days aging
                </span>
                <VehicleTypeBadge type={vehicle.type || 'New'} />
              </div>

              <button
                type="button"
                className="vd-hero-inspect-link"
                onClick={() => setActiveTab('inspection')}
              >
                <Camera size={12.5} />
                <span>{inspections.length} Check-in Inspections</span>
                {totalDamageCount > 0 && (
                  <span className="vd-hero-dmg-dot">
                    {totalDamageCount} damage
                  </span>
                )}
              </button>

              <div className="vd-hero-center-label">
                <span>Vehicle photo</span>
                <button
                  type="button"
                  className="vd-hero-view-link"
                  onClick={() => setActiveTab('inspection')}
                >
                  View check-in photos &amp; comments →
                </button>
              </div>

              <div className="vd-location-pill">
                <MapPin size={12} color="#f43f5e" />
                <span>
                  {vehicle.yard}, {vehicle.lane}
                </span>
              </div>
            </div>

            {/* Tabbed Info Card */}
            <div className="card vd-tabs-card">
              <div className="vd-tabs-bar" role="tablist">
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'movement', label: 'Movement History' },
                  { id: 'logistics', label: 'Logistics' },
                  {
                    id: 'inspection',
                    label: `Photo Inspection (${inspections.length})`,
                  },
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
                  <div className="pi-wrap">
                    <div className="pi-header">
                      <div>
                        <h3 className="vd-panel-title" style={{ marginBottom: 2 }}>
                          Check-in Photo Inspection History
                        </h3>
                        <p className="pi-sub">
                          Complete trail across branches — each check-in stores its details, 4-side photos, and damage comments.
                        </p>
                      </div>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ height: 34, padding: '0 13px', fontSize: 12.2 }}
                        onClick={() => setModalMode('new-inspection')}
                      >
                        <Plus size={14} /> New Check-in Inspection
                      </button>
                    </div>

                    {/* 3-Card Horizontal History List: Check-in | Images | Comments */}
                    <div className="pi-history-list">
                      {inspections.map((ins) => {
                        const dmgCount = ins.comments.filter((c) => c.isDamage).length;
                        const dmgAngles = new Set(
                          ins.comments
                            .filter((c) => c.isDamage)
                            .map((c) => c.angle.toLowerCase())
                        );
                        const draft = getDraft(ins.id);

                        return (
                          <div
                            key={ins.id}
                            className={`pi-entry-grid ${ins.isLatest ? 'latest' : ''}`}
                          >
                            {/* CARD 1: CHECK-IN */}
                            <div className="pi-card pi-checkin-card">
                              <div className="pi-card-eyebrow">
                                <ClipboardCheck size={12.5} />
                                <span>CHECK-IN</span>
                                {ins.isLatest && <span className="pi-latest-tag">Latest</span>}
                              </div>

                              <div className="pi-event-name">{ins.eventLabel}</div>

                              <div className="pi-meta-list">
                                <div className="pi-meta-row">
                                  <Building2 size={12.5} color="#64748b" />
                                  <div>
                                    <div className="pi-meta-primary">{ins.branch}</div>
                                    <div className="pi-meta-secondary">
                                      {ins.yard} · Lane {ins.lane}
                                    </div>
                                  </div>
                                </div>
                                <div className="pi-meta-row">
                                  <Clock size={12.5} color="#64748b" />
                                  <span className="pi-meta-primary tabular-nums">
                                    {ins.timestamp}
                                  </span>
                                </div>
                                <div className="pi-meta-row">
                                  <User size={12.5} color="#64748b" />
                                  <span className="pi-meta-primary">{ins.inspector}</span>
                                </div>
                                <div className="pi-meta-row">
                                  <Gauge size={12.5} color="#64748b" />
                                  <span className="pi-meta-primary tabular-nums">
                                    {ins.odometer}
                                  </span>
                                </div>
                              </div>

                              <div className="pi-card-status-foot">
                                {dmgCount > 0 ? (
                                  <span className="pi-dmg-status-pill warn">
                                    <AlertTriangle size={11.5} />
                                    {dmgCount} damage {dmgCount === 1 ? 'note' : 'notes'}
                                  </span>
                                ) : (
                                  <span className="pi-dmg-status-pill ok">
                                    <Check size={11.5} strokeWidth={2.5} />
                                    No damage
                                  </span>
                                )}
                                <span className="pi-id-tag tabular-nums">{ins.id}</span>
                              </div>
                            </div>

                            {/* CARD 2: IMAGES (4 Sides) */}
                            <div className="pi-card pi-images-card">
                              <div className="pi-card-eyebrow">
                                <ImageIcon size={12.5} />
                                <span>IMAGES</span>
                                <span className="pi-count-pill">4/4</span>
                              </div>

                              <div className="pi-img-grid-2x2">
                                {ins.photos.map((p, idx) => {
                                  const hasDmg = dmgAngles.has(p.side);
                                  return (
                                    <div
                                      key={p.side}
                                      className={`pi-img-tile ${hasDmg ? 'has-damage' : ''}`}
                                    >
                                      <img
                                        src={p.src}
                                        alt={`${ins.branch} ${p.label}`}
                                        onClick={() =>
                                          setLightboxState({ insId: ins.id, photoIdx: idx })
                                        }
                                      />
                                      <span className="pi-img-angle">
                                        {p.label}
                                        {hasDmg && <span className="pi-img-dmg-dot" title="Damage noted on this side" />}
                                      </span>
                                      <button
                                        type="button"
                                        className="pi-img-replace-btn"
                                        title={`Replace ${p.label} photo`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          triggerUpload(ins.id, p.side);
                                        }}
                                      >
                                        <Upload size={11} />
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* CARD 3: COMMENTS */}
                            <div className="pi-card pi-comments-card">
                              <div className="pi-card-eyebrow">
                                <MessageSquarePlus size={12.5} />
                                <span>COMMENTS</span>
                                <span className="pi-count-pill">{ins.comments.length}</span>
                              </div>

                              <div className="pi-comments-list">
                                {ins.comments.map((c) => (
                                  <div
                                    key={c.id}
                                    className={`pi-comment-item ${c.isDamage ? 'damage' : ''}`}
                                  >
                                    <div className="pi-comment-top">
                                      <span
                                        className={`pi-angle-chip ${c.isDamage ? 'damage' : ''}`}
                                      >
                                        {c.isDamage && <AlertTriangle size={10} />}
                                        {c.angle}
                                      </span>
                                      <span className="pi-comment-time">{c.time}</span>
                                    </div>
                                    <div className="pi-comment-text">{c.text}</div>
                                    <div className="pi-comment-author">— {c.author}</div>
                                  </div>
                                ))}
                                {ins.comments.length === 0 && (
                                  <div className="pi-comments-empty">
                                    No comments recorded for this check-in.
                                  </div>
                                )}
                              </div>

                              {!draft.open ? (
                                <button
                                  type="button"
                                  className="pi-add-comment-trigger"
                                  onClick={() => updateDraft(ins.id, { open: true })}
                                >
                                  <Plus size={12.5} /> Add comment / damage note
                                </button>
                              ) : (
                                <div className="pi-comment-composer">
                                  <div className="pi-composer-controls">
                                    <select
                                      value={draft.angle}
                                      onChange={(e) =>
                                        updateDraft(ins.id, { angle: e.target.value })
                                      }
                                      aria-label="Photo angle"
                                    >
                                      {ANGLE_OPTIONS.map((a) => (
                                        <option key={a} value={a}>
                                          {a}
                                        </option>
                                      ))}
                                    </select>
                                    <label className="pi-dmg-checkbox">
                                      <input
                                        type="checkbox"
                                        checked={draft.isDamage}
                                        onChange={(e) =>
                                          updateDraft(ins.id, { isDamage: e.target.checked })
                                        }
                                      />
                                      Damage
                                    </label>
                                  </div>
                                  <div className="pi-composer-input-row">
                                    <input
                                      type="text"
                                      placeholder="Describe condition or damage..."
                                      value={draft.text}
                                      onChange={(e) =>
                                        updateDraft(ins.id, { text: e.target.value })
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') submitComment(ins.id);
                                      }}
                                    />
                                    <button
                                      type="button"
                                      className="pi-send-btn"
                                      onClick={() => submitComment(ins.id)}
                                      title="Post comment"
                                    >
                                      <Send size={13} />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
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

            {/* Dynamic Damage Status Banner */}
            <button
              type="button"
              className={`vd-damage-banner ${totalDamageCount > 0 ? 'has-damage' : ''}`}
              onClick={() => setActiveTab('inspection')}
              title="Open Photo Inspection history"
            >
              {totalDamageCount > 0 ? (
                <>
                  <AlertTriangle size={14.5} strokeWidth={2.3} />
                  <span>
                    {totalDamageCount} damage {totalDamageCount === 1 ? 'note' : 'notes'} recorded
                  </span>
                </>
              ) : (
                <>
                  <Check size={14} strokeWidth={2.5} />
                  <span>No damage</span>
                </>
              )}
            </button>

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

      {/* Lightbox Modal */}
      {activeLightboxIns && activeLightboxPhoto && (
        <div className="modal-backdrop" onMouseDown={() => setLightboxState(null)}>
          <div
            className="vd-lightbox"
            onMouseDown={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="vd-lightbox-head">
              <div>
                <strong>
                  {activeLightboxIns.branch} — {activeLightboxPhoto.label} View
                </strong>
                <span style={{ color: '#94a3b8', fontSize: 12, marginLeft: 10 }}>
                  {activeLightboxIns.timestamp} · {activeLightboxIns.inspector}
                </span>
              </div>
              <button
                className="modal-close"
                style={{ color: '#fff' }}
                onClick={() => setLightboxState(null)}
              >
                <X size={20} />
              </button>
            </div>
            <img
              src={activeLightboxPhoto.src}
              alt={`${vehicle.model} ${activeLightboxPhoto.label}`}
              className="vd-lightbox-img"
            />
            <div className="vd-lightbox-foot">
              {activeLightboxIns.photos.map((p, idx) => (
                <button
                  key={p.side}
                  className={`vd-lightbox-tab ${idx === lightboxState.photoIdx ? 'active' : ''}`}
                  onClick={() =>
                    setLightboxState({ insId: activeLightboxIns.id, photoIdx: idx })
                  }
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

      {/* New Check-in Inspection Modal */}
      <Modal
        open={modalMode === 'new-inspection'}
        title="Record New Check-in Inspection"
        onClose={() => setModalMode(null)}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setModalMode(null)}>
              Cancel
            </button>
            <button className="btn btn-danger" onClick={handleCreateInspection}>
              Save Check-in Inspection
            </button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: 12 }}>
          <div className="form-field">
            <label>Check-in Yard</label>
            <select
              value={newInsForm.yard}
              onChange={(e) => setNewInsForm({ ...newInsForm, yard: e.target.value })}
            >
              {yards.map((y) => (
                <option key={y.id} value={y.name}>
                  {y.name} ({y.branch})
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>Lane</label>
            <input
              type="text"
              value={newInsForm.lane}
              onChange={(e) => setNewInsForm({ ...newInsForm, lane: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-field">
            <label>Inspector Name</label>
            <input
              type="text"
              value={newInsForm.inspector}
              onChange={(e) => setNewInsForm({ ...newInsForm, inspector: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Odometer</label>
            <input
              type="text"
              placeholder="e.g. 42 km"
              value={newInsForm.odometer}
              onChange={(e) => setNewInsForm({ ...newInsForm, odometer: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, alignItems: 'end' }}>
          <div className="form-field">
            <label>Comment Angle</label>
            <select
              value={newInsForm.angle}
              onChange={(e) => setNewInsForm({ ...newInsForm, angle: e.target.value })}
            >
              {ANGLE_OPTIONS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <label className="pi-dmg-checkbox" style={{ height: 38 }}>
            <input
              type="checkbox"
              checked={newInsForm.isDamage}
              onChange={(e) => setNewInsForm({ ...newInsForm, isDamage: e.target.checked })}
            />
            Flag as Damage
          </label>
        </div>

        <div className="form-field">
          <label>Check-in Comment / Damage Observation</label>
          <input
            type="text"
            placeholder="e.g. No new dents observed on arrival / Scuff mark on left fender"
            value={newInsForm.comment}
            onChange={(e) => setNewInsForm({ ...newInsForm, comment: e.target.value })}
          />
        </div>
        <div style={{ fontSize: 11.5, color: '#64748b' }}>
          All 4 side angles (Front, Rear, Left, Right) will be attached automatically and can be replaced directly from the Images card.
        </div>
      </Modal>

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
