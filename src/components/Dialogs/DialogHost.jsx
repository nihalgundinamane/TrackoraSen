import React, { useState, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import EditModal from '../Modal/EditModal';
import ConfirmModal from '../Modal/ConfirmModal';
import ImportModal from '../Import/ImportModal';
import SectionsManager from '../SectionsManager/SectionsManager';
import { UIContext } from '../../context/UIContext';
import { showToast } from '../../hooks/useToast';
import { SECTION } from '../../utils/constants';

/**
 * Owns every dialog once, for the whole app. Pages and layout pieces ask for them through
 * useUI(): openAdd, openEdit, requestDelete, openImport, openSections, jumpTo, exportBackup.
 */
const DialogHost = ({ store, sectionsApi, onImport, exportBackup, children }) => {
  const navigate = useNavigate();
  const [edit, setEdit]             = useState(null);   // { anime|null, defaultSection, initialTitle }
  const [dup, setDup]               = useState(null);   // { existing, fields, editId }
  const [confirmId, setConfirmId]   = useState(null);
  const [showImport, setImport]     = useState(false);
  const [showSections, setSections] = useState(false);

  const listRef = useRef(store.list);
  listRef.current = store.list;

  const openAdd  = useCallback(({ section, title } = {}) => setEdit({ anime: null, defaultSection: section, initialTitle: title }), []);
  const openEdit = useCallback((anime) => setEdit({ anime }), []);
  const requestDelete = useCallback((id) => { setEdit(null); setConfirmId(id); }, []);
  const jumpTo = useCallback((id) => {
    const a = listRef.current.find(x => x.id === id);
    if (a) navigate(`/list?section=${a.section}`, { state: { highlight: id, at: Date.now() } });
  }, [navigate]);

  const handleSave = useCallback((fields) => {
    if (edit?.anime) {
      const res = store.update(edit.anime.id, fields);
      if (res.duplicate) { setDup({ existing: res.duplicate, fields, editId: edit.anime.id }); return; }
      showToast(`Saved “${fields.title || edit.anime.title}”`);
    } else {
      const res = store.add(fields);
      if (res.duplicate) { setDup({ existing: res.duplicate, fields, editId: null }); return; }
      showToast(`Added “${fields.title}”`);
    }
    setEdit(null);
  }, [edit, store]);

  const saveAnyway = useCallback(() => {
    if (!dup) return;
    if (dup.editId) store.update(dup.editId, dup.fields, { allowDuplicate: true });
    else store.add(dup.fields, { allowDuplicate: true });
    showToast(`Saved “${dup.fields.title}”`);
    setDup(null); setEdit(null);
  }, [dup, store]);

  const viewExisting = useCallback(() => {
    if (!dup) return;
    const id = dup.existing.id;
    setDup(null); setEdit(null); jumpTo(id);
  }, [dup, jumpTo]);

  const target = confirmId ? store.list.find(a => a.id === confirmId) : null;
  const confirmDelete = useCallback(() => {
    const index = listRef.current.findIndex(a => a.id === confirmId);
    const t = listRef.current[index];
    setConfirmId(null);
    if (!t) return;
    store.remove(t.id);
    showToast(`Deleted “${t.title}”`, {
      duration: 6000, actionLabel: 'Undo',
      // Puts back only this anime, where it was — nothing else is touched
      onAction: () => store.restore(t, index),
    });
  }, [confirmId, store]);

  const ctx = useMemo(() => ({
    openAdd, openEdit, requestDelete, jumpTo, exportBackup,
    openImport: () => setImport(true),
    openSections: () => setSections(true),
  }), [openAdd, openEdit, requestDelete, jumpTo, exportBackup]);

  const sections = sectionsApi.sections;

  return (
    <UIContext.Provider value={ctx}>
      {children}

      {edit && (
        <EditModal
          key={edit.anime?.id || 'new'}
          anime={edit.anime} sections={sections}
          initialTitle={edit.initialTitle} defaultSection={edit.defaultSection}
          suspended={Boolean(dup)}
          onClose={() => setEdit(null)} onSave={handleSave} onDelete={requestDelete}
        />
      )}

      {dup && (
        <ConfirmModal
          title="Already on your list"
          message={`“${dup.existing.title}” is already tracked. Save this anyway, or look at the existing one?`}
          confirmLabel="Save anyway" extraLabel="View existing" onExtra={viewExisting}
          onConfirm={saveAnyway} onCancel={() => setDup(null)}
        />
      )}

      {target && (
        <ConfirmModal
          title={`Delete ${target.title}?`}
          message={target.section === SECTION.WATCH_AGAIN
            ? 'This is a Watch Again title, so it will leave Completed too. You can undo it from the message that appears right after.'
            : 'It leaves your list now. You can undo it from the message that appears right after.'}
          confirmLabel="Delete anime" onConfirm={confirmDelete} onCancel={() => setConfirmId(null)}
        />
      )}

      {showImport && (
        <ImportModal onImport={onImport} onClose={() => setImport(false)} knownSectionKeys={sections.map(s => s.key)} />
      )}

      {showSections && (
        <SectionsManager
          sections={sections}
          onAdd={(label) => sectionsApi.addSection(label)}
          onRename={sectionsApi.renameSection} onRemove={(key) => { sectionsApi.removeSection(key); store.bulkMoveSection(key, SECTION.FUTURE); }}
          onReorder={sectionsApi.reorderSection} onReset={sectionsApi.resetSections}
          onSetAiring={sectionsApi.setAiring} onClose={() => setSections(false)}
        />
      )}
    </UIContext.Provider>
  );
};

export default DialogHost;
