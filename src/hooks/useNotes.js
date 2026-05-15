import { useCallback, useEffect, useState } from 'react';
import {
  createBlankNote,
  createFile,
  createFolder,
  loadFiles,
  loadFolders,
  loadNotes,
  saveFiles,
  saveFolders,
  saveNotes,
} from '../lib/storage.js';

/**
 * useNotes is the single source of truth for folders, files and notes.
 *
 * It reads the initial state from localStorage on mount and writes back
 * any time the data changes, so callers never have to think about
 * persistence — they just call the returned action functions.
 *
 * Hierarchy: Folder → File → Note. Deleting a folder cascades down to
 * its files and their notes. Deleting a file cascades down to its notes.
 *
 * Returned actions:
 *   addNote(fileId?)        -> creates a blank note, returns its id
 *   updateNote(id, patch)   -> merges patch into the matching note
 *   deleteNote(id)
 *   addFolder(name)
 *   renameFolder(id, name)
 *   deleteFolder(id)        -> cascades to files + notes inside
 *   addFile(folderId, name)
 *   renameFile(id, name)
 *   deleteFile(id)          -> cascades to notes inside
 */
export function useNotes() {
  const [notes, setNotes] = useState(() => loadNotes());
  const [folders, setFolders] = useState(() => loadFolders());
  const [files, setFiles] = useState(() => loadFiles());

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  useEffect(() => {
    saveFolders(folders);
  }, [folders]);

  useEffect(() => {
    saveFiles(files);
  }, [files]);

  // --- Notes ----------------------------------------------------------------
  const addNote = useCallback((fileId = null) => {
    const note = createBlankNote({ fileId });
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

  // --- Folders --------------------------------------------------------------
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

  const deleteFolder = useCallback(
    (folderId) => {
      // Find every file that belongs to this folder so we can also drop
      // their notes. Doing the lookup eagerly keeps the three setState
      // calls below trivially correct.
      const removedFileIds = new Set(
        files.filter((file) => file.folderId === folderId).map((file) => file.id),
      );
      setFolders((prev) => prev.filter((folder) => folder.id !== folderId));
      setFiles((prev) => prev.filter((file) => file.folderId !== folderId));
      setNotes((prev) => prev.filter((note) => !removedFileIds.has(note.fileId)));
    },
    [files],
  );

  // --- Files ----------------------------------------------------------------
  const addFile = useCallback((folderId, name) => {
    const file = createFile(folderId, name);
    setFiles((prev) => [...prev, file]);
    return file.id;
  }, []);

  const renameFile = useCallback((id, name) => {
    setFiles((prev) => prev.map((file) => (file.id === id ? { ...file, name } : file)));
  }, []);

  const deleteFile = useCallback((fileId) => {
    setFiles((prev) => prev.filter((file) => file.id !== fileId));
    setNotes((prev) => prev.filter((note) => note.fileId !== fileId));
  }, []);

  return {
    notes,
    folders,
    files,
    addNote,
    updateNote,
    deleteNote,
    addFolder,
    renameFolder,
    deleteFolder,
    addFile,
    renameFile,
    deleteFile,
  };
}
