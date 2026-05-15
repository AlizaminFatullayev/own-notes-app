/**
 * Preload script.
 *
 * Right now the renderer doesn't need any privileged APIs — notes are
 * stored in localStorage, which works the same in Electron as it does in
 * the browser. We keep this file as a placeholder so when we later need
 * to expose, say, file-system access for note import/export, we have the
 * secure bridge ready (contextBridge.exposeInMainWorld).
 */
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('cybernote', {
  // Intentionally empty for now. Add bridges here when we need them.
});
