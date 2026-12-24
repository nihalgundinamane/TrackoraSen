import React, { useState, useCallback } from 'react';
import Modal from '../Modal/Modal';
import { AlertIcon, UploadIcon } from '../Icons';
import { parseMalXml, parseJsonImport } from '../../utils/importParsers';

/** Import a TrackoraSen backup (any version), a MyAnimeList XML export, or an AniList JSON export. */
const ImportModal = ({ onImport, onClose, knownSectionKeys = [] }) => {
  const [mode, setMode]       = useState('merge');   // 'merge' | 'replace'
  const [status, setStatus]   = useState('idle');    // idle | preview | error
  const [fileName, setFile]   = useState('');
  const [preview, setPreview] = useState([]);
  const [meta, setMeta]       = useState({});
  const [errMsg, setErrMsg]   = useState('');

  const handleFile = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFile(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      try {
        const isXml = file.name.toLowerCase().endsWith('.xml') || text.trim().startsWith('<');
        const parsed = isXml ? { entries: parseMalXml(text), meta: { source: 'mal' } } : parseJsonImport(text);
        if (!parsed.entries.length) throw new Error('No entries found in this file.');
        setPreview(parsed.entries); setMeta(parsed.meta || {}); setStatus('preview'); setErrMsg('');
      } catch (err) {
        setErrMsg(err.message || 'This file could not be read.'); setStatus('error');
      }
    };
    reader.readAsText(file);
  }, []);

  // An old backup (version 1) has no section list, so custom section names can't come with it.
  const unnamedKeys = (() => {
    if (meta.source !== 'native' || meta.sections) return [];
    const known = new Set(knownSectionKeys);
    return [...new Set(preview.map(a => a.section))].filter(k => !known.has(k));
  })();
  const unnamedCount = preview.filter(a => unnamedKeys.includes(a.section)).length;

  return (
    <Modal title="Import anime" onClose={onClose} size="modal-md">
      <label className="import-drop inset-box">
        <input type="file" accept=".json,.xml,application/json,text/xml" onChange={handleFile} />
        <span className="row" style={{ justifyContent: 'center' }}><UploadIcon /><strong>{fileName || 'Choose a backup file'}</strong></span>
        <span className="muted">TrackoraSen backup (.json), MyAnimeList (.xml) or AniList (.json)</span>
      </label>

      {status === 'error' && <p className="field-error" role="alert"><AlertIcon />{errMsg}</p>}

      {status === 'preview' && (
        <>
          <p><strong className="mono">{preview.length}</strong> entries found.</p>
          <div className="import-preview inset-box">
            {preview.slice(0, 5).map((a, i) => (
              <div key={i} className="import-row"><span>{a.title}</span><span className="muted">{a.section}</span></div>
            ))}
            {preview.length > 5 && <span className="muted">and {preview.length - 5} more</span>}
          </div>
          {unnamedKeys.length > 0 && (
            <p className="warn-pill" style={{ alignSelf: 'flex-start', borderRadius: 14 }}>
              <AlertIcon />
              <span style={{ whiteSpace: 'normal' }}>
                This backup is from an older version and doesn't store custom section names.{' '}
                {unnamedCount} anime belong to {unnamedKeys.length} custom section{unnamedKeys.length === 1 ? '' : 's'} that
                don't exist here — they will appear under "Recovered section". Import a backup exported from version 3 to keep the names.
              </span>
            </p>
          )}
          {meta.sections && (
            <p className="muted">
              This backup also carries your {meta.sections.length} sections{meta.settings ? ' and your settings' : ''}.
              {mode === 'replace' ? ' Replace restores them.' : ' Merge only adds sections you don’t have yet.'}
            </p>
          )}
          {meta.legacyRatings && <p className="muted">Ratings from 1–10 are converted to percent (7 becomes 70%).</p>}
          <div className="stack" style={{ gap: 8 }}>
            <span className="label">When anime already exist</span>
            <div className="inset seg" role="group" aria-label="Import mode">
              <button className={`seg-btn${mode === 'merge' ? ' on' : ''}`} onClick={() => setMode('merge')}>Merge, skip duplicates</button>
              <button className={`seg-btn${mode === 'replace' ? ' on' : ''}`} onClick={() => setMode('replace')}>Replace everything</button>
            </div>
          </div>
        </>
      )}

      <div className="modal-actions">
        <button className="btn btn-glass" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={status !== 'preview'}
          onClick={() => { onImport(preview, mode, meta); onClose(); }}>
          Import {status === 'preview' ? preview.length : ''} anime
        </button>
      </div>
    </Modal>
  );
};

export default ImportModal;
