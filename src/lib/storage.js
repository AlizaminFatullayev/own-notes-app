/**
 * Persistence layer for CyberNote.
 *
 * Everything is stored in the browser's localStorage as JSON. This keeps
 * the app fully offline-capable and lets the exact same code run unchanged
 * inside Electron (Electron exposes the same localStorage API).
 *
 * Data model — three levels:
 *
 *   Folder  →  File  →  Note
 *
 *   Folder: { id, name }
 *   File:   { id, folderId, name }
 *   Note:   {
 *     id, fileId, title, body, tags,
 *     locked, passwordHash,
 *     createdAt, updatedAt,
 *   }
 *
 * A note can have `fileId === null`, which means "not inside any file yet"
 * (these still show up in the All / Current / Locked smart views).
 */

const NOTES_KEY = 'cybernote.notes';
const FOLDERS_KEY = 'cybernote.folders';
const FILES_KEY = 'cybernote.files';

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

export function loadFiles() {
  return readJSON(FILES_KEY, []);
}
export function saveFiles(files) {
  writeJSON(FILES_KEY, files);
}

/**
 * Build a fresh, empty note. Centralised here so every caller agrees on
 * the default shape — no surprise undefined fields.
 */
export function createBlankNote({ fileId = null } = {}) {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    title: 'Untitled note',
    body: '',
    tags: [],
    fileId,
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

export function createFile(folderId, name) {
  return {
    id: crypto.randomUUID(),
    folderId,
    name: name.trim() || 'New file',
  };
}
