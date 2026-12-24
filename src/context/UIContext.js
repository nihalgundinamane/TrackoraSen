import { createContext, useContext } from 'react';

/**
 * Actions any page or layout piece can trigger without owning the dialogs:
 * the dialogs live once, in DialogHost.
 */
const noop = () => {};
export const UIContext = createContext({
  openAdd: noop,       // ({ section, title }) — open the Add dialog
  openEdit: noop,      // (anime)
  requestDelete: noop, // (id)
  openImport: noop,
  openSections: noop,
  jumpTo: noop,        // (id) — show this anime in its section and highlight it
  exportBackup: noop,
});
export const useUI = () => useContext(UIContext);
