import { useCallback, useEffect, useState } from 'react';
import {
  createBlankNote,
  createFolder,
  loadFolders,
  loadNotes,
  saveFolders,
  saveNotes,
} from '../lib/storage.js';

/**
 * useNotes is the single source of truth for notes and folders.
 *
 * It reads the initial state from localStorage on mount and writes back
 * any time the data changes, so callers never have to think about
 * persistence — they just call the returned action functions.
 *
 * Returned actions:
 *   addNote(folderId?)        -> creates a blank note and returns its id
 *   updateNote(id, patch)     -> merges patch into the matching note
 *   deleteNote(id)
 *   addFolder(name)
 *   renameFolder(id, name)
 *   deleteFolder(id)          -> also unsets folderId on contained notes
 */
export function useNotes() {
  const [notes, setNotes] = useState(() => loadNotes());
  const [folders, setFolders] = useState(() => loadFolders());

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  useEffect(() => {
    saveFolders(folders);
  }, [folders]);

  const addNote = useCallback((folderId = null) => {
    const note = createBlankNote({ folderId });
    setNotes((prev) => [note, ...prev]);
    return note.id;
  }, []);

  const updateNote = useCallback((id, patch) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id ? { ...note, ...patch, updatedAt: Date.now() } : note,
      ),
    );
  }, []);

  const deleteNote = useCallback((id) => {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  }, []);

  const addFolder = useCallback((name) => {
    const folder = createFolder(name);
    setFolders((prev) => [...prev, folder]);
    return folder.id;
  }, []);

  const renameFolder = useCallback((id, name) => {
    setFolders((prev) =>
      prev.map((folder) => (folder.id === id ? { ...folder, name } : folder)),
    );
  }, []);

  const deleteFolder = useCallback((id) => {
    setFolders((prev) => prev.filter((folder) => folder.id !== id));
    setNotes((prev) =>
      prev.map((note) => (note.folderId === id ? { ...note, folderId: null } : note)),
    );
  }, []);

  return {
    notes,
    folders,
    addNote,
    updateNote,
    deleteNote,
    addFolder,
    renameFolder,
    deleteFolder,
  };
}
