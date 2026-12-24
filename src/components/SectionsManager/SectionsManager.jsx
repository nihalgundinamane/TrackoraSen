import React, { useState } from 'react';
import Modal from '../Modal/Modal';
import { EditIcon, TrashIcon, CheckIcon } from '../Icons';

/** Rename, reorder, add and remove sections; mark which ones carry airing days. */
const SectionsManager = ({ sections, onAdd, onRename, onRemove, onReorder, onReset, onSetAiring, onClose }) => {
  const [newLabel, setNewLabel] = useState('');
  const [editKey, setEditKey]   = useState(null);
  const [editVal, setEditVal]   = useState('');

  const handleAdd = () => { if (newLabel.trim()) { onAdd(newLabel.trim()); setNewLabel(''); } };
  const saveEdit = (key) => { if (editVal.trim()) onRename(key, editVal.trim()); setEditKey(null); };

  return (
    <Modal title="Manage sections" onClose={onClose} size="modal-md">
      <p className="muted">Built-in sections keep their names and can't be removed. Turn on “Airing days” to give a section the day picker and week view.</p>
      <div className="sections-list">
        {sections.map((s, i) => (
          <div key={s.key} className="section-item inset-box">
            <div className="stack" style={{ gap: 2 }}>
              <button className="btn-ghost-icon" style={{ width: 28, height: 20, borderRadius: 6, fontSize: 12 }} disabled={i === 0}
                onClick={() => onReorder(s.key, sections[i - 1].key)} aria-label={`Move ${s.label} up`}>▲</button>
              <button className="btn-ghost-icon" style={{ width: 28, height: 20, borderRadius: 6, fontSize: 12 }} disabled={i === sections.length - 1}
                onClick={() => onReorder(s.key, sections[i + 1].key)} aria-label={`Move ${s.label} down`}>▼</button>
            </div>
            {editKey === s.key ? (
              <input className="input" style={{ minHeight: 40 }} value={editVal} autoFocus aria-label={`Rename ${s.label}`}
                onChange={e => setEditVal(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') saveEdit(s.key); if (e.key === 'Escape') setEditKey(null); }}
                onBlur={() => saveEdit(s.key)} />
            ) : (
              <span className="section-item-label">{s.label}</span>
            )}
            {!s.isDefault && (
              <label className="airing-toggle">
                <button type="button" role="switch" aria-checked={Boolean(s.airing)} className="switch" aria-label={`Airing days for ${s.label}`}
                  onClick={() => onSetAiring(s.key, !s.airing)}><i /></button>
                <span>Airing days</span>
              </label>
            )}
            {!s.isDefault && (editKey === s.key
              ? <button className="btn-ghost-icon" onClick={() => saveEdit(s.key)} aria-label="Save name"><CheckIcon /></button>
              : <button className="btn-ghost-icon" onClick={() => { setEditKey(s.key); setEditVal(s.label); }} aria-label={`Rename ${s.label}`}><EditIcon /></button>)}
            {!s.isDefault && <button className="btn-ghost-icon" onClick={() => onRemove(s.key)} aria-label={`Remove ${s.label}`}><TrashIcon /></button>}
          </div>
        ))}
      </div>
      <div className="field">
        <label className="label" htmlFor="new-section">Add a section</label>
        <div className="add-section-row">
          <input id="new-section" className="input" placeholder="Section name" value={newLabel}
            onChange={e => setNewLabel(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAdd()} />
          <button className="btn btn-primary" onClick={handleAdd}>Add</button>
        </div>
      </div>
      <div className="modal-actions">
        <button className="btn btn-text" onClick={() => { onReset(); onClose(); }}>Reset to defaults</button>
        <span className="spacer" />
        <button className="btn btn-primary" onClick={onClose}>Done</button>
      </div>
    </Modal>
  );
};

export default SectionsManager;
