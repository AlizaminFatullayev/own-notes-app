/**
 * Persistence layer for CyberNote.
 *
 * Everything is stored in the browser's localStorage as JSON. This keeps the
 * app fully offline-capable and lets the exact same code run unchanged
 * inside Electron (Electron exposes the same localStorage API).
 *
 * Shape of the data:
 *   notes:    Array<Note>
 *   folders:  Array<Folder>
 *
 * Each Note:
 *   {
 *     id: string,             // unique, generated with crypto.randomUUID
 *     title: string,
 *     body: string,
 *     tags: string[],
 *     folderId: string | null,
 *     locked: boolean,        // when true, body is the encoded ciphertext
 *     passwordHash: string?,  // sha-256 of the password, only when locked
 *     createdAt: number,      // Date.now()
 *     updatedAt: number,
 *   }
 *
 * Each Folder:
 *   { id: string, name: string }
 */

const NOTES_KEY = 'cybernote.notes';
const FOLDERS_KEY = 'cybernote.folders';

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (_err) {
    // If a user manually edits localStorage and corrupts the JSON, fall
    // back to the default rather than crashing the whole app.
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadNotes() {
  return readJSON(NOTES_KEY, []);
}

export function saveNotes(notes) {
  writeJSON(NOTES_KEY, notes);
}

export function loadFolders() {
  return readJSON(FOLDERS_KEY, []);
}

export function saveFolders(folders) {
  writeJSON(FOLDERS_KEY, folders);
}

/**
 * Build a fresh, empty note. Centralised here so every caller agrees on
 * the default shape — no surprise undefined fields.
 */
export function createBlankNote({ folderId = null } = {}) {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    title: 'Untitled note',
    body: '',
    tags: [],
    folderId,
    locked: false,
    passwordHash: null,
    createdAt: now,
    updatedAt: now,
  };
}

export function createFolder(name) {
  return {
    id: crypto.randomUUID(),
    name: name.trim() || 'New folder',
  };
}
