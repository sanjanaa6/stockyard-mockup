import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import Modal from '../components/Modal.jsx';
import { useAppState } from '../App.jsx';
import { KEY_COLOUR_SOP } from '../data/mockData.js';

const SETTINGS_TABS = [
  { label: 'Branch Configuration', slug: 'branch-configuration' },
  { label: 'Yard Structure', slug: 'yard-structure' },
  { label: 'Key Colour SOP', slug: 'key-colour-sop' },
  { label: 'Lane - Model Rules', slug: 'lane-model-rules' },
  { label: 'General', slug: 'general' },
];

export default function Settings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { branches, setBranches, yards, showToast } = useAppState();
  const urlSlug = searchParams.get('tab');
  const matchedTab = SETTINGS_TABS.find((t) => t.slug === urlSlug);
  const activeTab = matchedTab ? matchedTab.label : 'Branch Configuration';

  const setActiveTab = (tabObj) => {
    const next = new URLSearchParams(searchParams);
    if (tabObj.slug === 'branch-configuration') next.delete('tab');
    else next.set('tab', tabObj.slug);
    setSearchParams(next, { replace: true });
  };
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', code: '' });

  const filteredBranches = useMemo(() => {
    if (!search.trim()) return branches;
    const q = search.toLowerCase();
    return branches.filter(
      (b) => b.name.toLowerCase().includes(q) || b.code.toLowerCase().includes(q)
    );
  }, [branches, search]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', code: '' });
    setModalOpen(true);
  };

  const openEdit = (branch) => {
    setEditing(branch);
    setForm({ name: branch.name, code: branch.code });
    setModalOpen(true);
  };

  const saveBranch = () => {
    if (!form.name.trim() || !form.code.trim()) return;
    if (editing) {
      setBranches((prev) =>
        prev.map((b) =>
          b.id === editing.id ? { ...b, name: form.name.trim(), code: form.code.trim() } : b
        )
      );
      showToast('Branch updated');
    } else {
      setBranches((prev) => [
        ...prev,
        { id: form.code.trim(), name: form.name.trim(), code: form.code.trim() },
      ]);
      showToast('Branch added');
    }
    setModalOpen(false);
  };

  return (
    <div className="settings-layout">
      <aside className="settings-nav-card" aria-label="Settings sections">
        {SETTINGS_TABS.map((t) => (
          <button
            key={t.slug}
            className={`settings-nav-item ${activeTab === t.label ? 'active' : ''}`}
            onClick={() => setActiveTab(t)}
          >
            {t.label}
          </button>
        ))}
      </aside>

      <section>
        {activeTab === 'Branch Configuration' && (
          <>
            <div className="settings-panel-header">
              <h2 className="settings-panel-title">Branch Configuration</h2>
              <button className="btn btn-danger" style={{ height: 36, fontSize: 12.6 }} onClick={openAdd}>
                + Add Branch
              </button>
            </div>

            <div className="search-box settings-search-wrap">
              <Search size={15} className="search-box-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search by branch name or code"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="branch-list">
              {filteredBranches.map((branch) => (
                <div key={branch.id} className="branch-item-card">
                  <div>
                    <div className="branch-item-name">{branch.name}</div>
                    <div className="branch-item-code">Code: {branch.code}</div>
                  </div>
                  <button className="btn-edit-sm" onClick={() => openEdit(branch)}>
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'Yard Structure' && (
          <>
            <div className="settings-panel-header">
              <h2 className="settings-panel-title">Yard Structure</h2>
            </div>
            <div className="branch-list">
              {yards.map((y) => (
                <div key={y.id} className="branch-item-card">
                  <div>
                    <div className="branch-item-name">{y.name}</div>
                    <div className="branch-item-code">
                      {y.branch} · {y.lanesTotal} lanes · Capacity {y.capacity}
                    </div>
                  </div>
                  <button className="btn-edit-sm" onClick={() => showToast(`Managing ${y.name}`)}>
                    Configure
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'Key Colour SOP' && (
          <>
            <div className="settings-panel-header">
              <h2 className="settings-panel-title">Key Colour SOP</h2>
            </div>
            <div className="branch-list">
              {KEY_COLOUR_SOP.map((k) => (
                <div key={k.color} className="branch-item-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: 999,
                        background: k.hex,
                        display: 'inline-block',
                      }}
                    />
                    <div>
                      <div className="branch-item-name">{k.color}</div>
                      <div className="branch-item-code">{k.meaning}</div>
                    </div>
                  </div>
                  <button className="btn-edit-sm" onClick={() => showToast(`Editing ${k.color} tag rule`)}>
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'Lane - Model Rules' && (
          <>
            <div className="settings-panel-header">
              <h2 className="settings-panel-title">Lane - Model Rules</h2>
            </div>
            <div className="card" style={{ padding: 20, fontSize: 13, color: '#475569' }}>
              Vehicles are automatically suggested a target lane based on their assigned model and branch capacity thresholds (Available &lt;75%, Near capacity 75–89%, Critical 90%+).
            </div>
          </>
        )}

        {activeTab === 'General' && (
          <>
            <div className="settings-panel-header">
              <h2 className="settings-panel-title">General</h2>
            </div>
            <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-field">
                <label>Organization Name</label>
                <input type="text" defaultValue="YardOps Stockyard Management" />
              </div>
              <div className="form-field">
                <label>Aging Threshold (Days)</label>
                <input type="number" defaultValue={30} />
              </div>
              <div>
                <button className="btn btn-danger" onClick={() => showToast('Preferences saved')}>
                  Save Preferences
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Branch' : 'Add Branch'}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button className="btn btn-danger" onClick={saveBranch}>
              Save Branch
            </button>
          </>
        }
      >
        <div className="form-field">
          <label>Branch Name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="form-field">
          <label>Branch Code</label>
          <input
            type="text"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
          />
        </div>
      </Modal>
    </div>
  );
}
