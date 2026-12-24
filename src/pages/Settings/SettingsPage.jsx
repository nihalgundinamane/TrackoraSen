import React from 'react';
import { DownloadIcon, UploadIcon, AlertIcon, CheckIcon } from '../../components/Icons';
import { THEMES, LAYOUTS } from '../../utils/settings';
import { APP_VERSION } from '../../version';
import { useUI } from '../../context/UIContext';
import { readJSON } from '../../utils/storage';

const QUOTA_MB = 5;

const usedMB = () => {
  let chars = 0;
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith('trackorasen-')) chars += k.length + (localStorage.getItem(k) || '').length; } } catch { /* ignore */ }
  return chars / (1024 * 1024);
};

const ThemeCard = ({ t, on, onPick }) => (
  <button className={`option-card raised${on ? ' selected' : ''}`} aria-pressed={on} onClick={onPick}>
    <div className="theme-preview" data-theme={t.key}>
      <i style={{ left: 10, top: 10, width: 34, height: 76, borderRadius: 9, background: 'var(--p1)', border: '1px solid var(--ln)' }} />
      <i style={{ left: 54, top: 12, right: 12, height: 16, borderRadius: 8, background: 'var(--on)' }} />
      <i style={{ left: 54, top: 42, right: 44, height: 10, borderRadius: 6, background: 'linear-gradient(90deg, var(--f1), var(--f3))' }} />
      <i style={{ left: 54, top: 62, width: 54, height: 22, borderRadius: 11, background: 'var(--b1)' }} />
    </div>
    <div className="option-foot"><div><strong>{t.name}</strong><span className="muted">{t.note}</span></div>{on && <span className="chip"><CheckIcon style={{ width: 14, height: 14 }} /> Selected</span>}</div>
  </button>
);

const LayoutCard = ({ l, on, onPick }) => {
  const side = <i style={{ left: 8, top: 8, bottom: 8, width: 30, background: 'var(--on)' }} />;
  const top = (left) => <i style={{ left, right: 8, top: 8, height: 14, borderRadius: 7, background: 'var(--on)' }} />;
  const body = (left, tp) => <><i className="hot" style={{ left, right: 30, top: tp }} /><i style={{ left, right: 70, top: tp + 22, height: 12, borderRadius: 6 }} /></>;
  const art = { side: <>{side}{body(48, 22)}</>, top: <>{top(8)}{body(8, 34)}</>, both: <>{side}{top(46)}{body(46, 34)}</> }[l.key];
  return (
    <button className={`option-card raised${on ? ' selected' : ''}`} aria-pressed={on} onClick={onPick}>
      <div className="layout-preview" aria-hidden="true">{art}</div>
      <div className="option-foot"><div><strong>{l.name}</strong><span className="muted">{l.note}</span></div>{on && <span className="chip"><CheckIcon style={{ width: 14, height: 14 }} /> Selected</span>}</div>
    </button>
  );
};

const SettingsPage = ({ settings, onUpdate }) => {
  const { exportBackup, openImport, openSections } = useUI();
  const mb = usedMB();
  const pct = Math.min(100, (mb / QUOTA_MB) * 100);
  const lastBackup = readJSON('trackorasen-last-backup');
  const state = pct >= 85 ? 'Almost full. Back up now.' : pct >= 60 ? 'Getting full. Back up soon.' : 'Plenty of room. You will get a warning before it fills up.';

  return (
    <div>
      <h1 className="page-title">Settings</h1>
      <p className="page-sub">Appearance, layout and your data</p>
      <div className="settings-grid">
        <section className="glass panel">
          <div><h2>Colour</h2><p className="panel-desc">Pick the look. It applies everywhere and is remembered on this device. Soft Light and Soft Dark are the same palette in light and dark.</p></div>
          <div className="option-grid themes">{THEMES.map(t => <ThemeCard key={t.key} t={t} on={settings.theme === t.key} onPick={() => onUpdate({ theme: t.key })} />)}</div>
        </section>

        <section className="glass panel phone-hide">
          <div><h2>Layout</h2><p className="panel-desc">Choose how you move around the app on wide screens. Phones always use the bottom bar.</p></div>
          <div className="option-grid">{LAYOUTS.map(l => <LayoutCard key={l.key} l={l} on={settings.layout === l.key} onPick={() => onUpdate({ layout: l.key })} />)}</div>
        </section>

        <section className="glass panel">
          <div><h2>Airing sections</h2><p className="panel-desc">For sections that have airing days, such as Currently Airing and Watching.</p></div>
          <div className="setting-row"><div><strong>Default view</strong><span className="muted">What opens first</span></div>
            <div className="inset seg" role="group" aria-label="Default view">
              <button className={`seg-btn${settings.airingView === 'list' ? ' on' : ''}`} aria-pressed={settings.airingView === 'list'} onClick={() => onUpdate({ airingView: 'list' })}>List</button>
              <button className={`seg-btn${settings.airingView === 'week' ? ' on' : ''}`} aria-pressed={settings.airingView === 'week'} onClick={() => onUpdate({ airingView: 'week' })}>Week</button>
            </div>
          </div>
          <div className="setting-row"><div><strong>Show “This week” panel</strong><span className="muted">Beside the cards in List view</span></div>
            <button role="switch" aria-checked={settings.weekPanel} aria-label="Show This week panel" className="switch" onClick={() => onUpdate({ weekPanel: !settings.weekPanel })}><i /></button>
          </div>
        </section>

        <section className="glass panel">
          <div><h2>Sections</h2><p className="panel-desc">Rename, reorder or add your own sections, and choose which ones have airing days.</p></div>
          <div className="row"><button className="btn btn-glass" onClick={openSections}>Manage sections</button></div>
        </section>

        <section className="glass panel">
          <div><h2>Your data</h2><p className="panel-desc">Backups keep your anime, sections and settings. Nothing leaves this device unless you export it.</p></div>
          <div className="row">
            <button className="btn btn-primary" onClick={exportBackup}><DownloadIcon />Export backup</button>
            <button className="btn btn-glass" onClick={openImport}><UploadIcon />Import backup</button>
          </div>
          <div className="meter">
            <div className="row row-between"><strong>Browser storage</strong><span className="mono">{mb.toFixed(1)} MB of about {QUOTA_MB} MB</span></div>
            <div className="bar"><i style={{ width: `${pct}%` }} /></div>
            {pct >= 60 ? <p className="warn-pill" style={{ alignSelf: 'flex-start' }}><AlertIcon />{state}</p> : <p className="muted">{state}</p>}
          </div>
          <p className="muted">{typeof lastBackup === 'string' ? `Last backup: ${new Date(lastBackup).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}` : 'No backup made on this device yet.'}</p>
        </section>

        <p className="muted mono">TrackoraSen · Version {APP_VERSION}</p>
      </div>
    </div>
  );
};

export default SettingsPage;
