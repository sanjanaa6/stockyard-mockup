import React from 'react';

const TYPE_META = {
  New: { cls: 'vtype-new', dot: '#4f46e5', label: 'New' },
  Used: { cls: 'vtype-used', dot: '#9333ea', label: 'Used' },
  'Test Drive': { cls: 'vtype-td', dot: '#0d9488', label: 'Test Drive' },
};

export default function VehicleTypeBadge({ type = 'New', showDot = true, compact = false }) {
  const meta = TYPE_META[type] || TYPE_META.New;
  return (
    <span className={`vtype-pill ${meta.cls} ${compact ? 'compact' : ''}`}>
      {showDot && <span className="vtype-dot" style={{ background: meta.dot }} />}
      {meta.label}
    </span>
  );
}
