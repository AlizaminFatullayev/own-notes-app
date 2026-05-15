import { useMemo, useState } from 'react';
import { Sidebar } from './components/Sidebar.jsx';
import { TopBar } from './components/TopBar.jsx';
import { NoteGrid } from './components/NoteGrid.jsx';
import { NoteEditor } from './components/NoteEditor.jsx';
import { ContextMenu } from './components/ContextMenu.jsx';
import { useNotes } from './hooks/useNotes.js';

/**
 * Top-level component.
 *
 * Holds UI-only state that doesn't belong in storage:
 *   - which view is selected in the sidebar
 *   - the search term
 *   - which note is currently open in the editor
 *   - the position of the note-card right-click menu (if any)
 *
 * Everything persistent lives in useNotes.
 */
export default function App() {
  const {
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
  } = useNotes();

  const [view, setView] = useState('current');
  const [searchTerm, setSearchTerm] = useState('');
  const [openNoteId, setOpenNoteId] = useState(null);
  const [noteMenu, setNoteMenu] = useState(null);

  const visibleNotes = useMemo(
    () => filterNotes(notes, view, searchTerm),
    [notes, view, searchTerm],
  );

  const openNote = openNoteId ? notes.find((note) => note.id === openNoteId) : null;
  const heading = getHeadingForView(view, folders, files);

  // If a file is the active view, drop new notes straight into it. Otherwise
  // the note starts unattached and shows in the smart views only.
  function handleCreateNote() {
    const targetFileId = files.some((file) => file.id === view) ? view : null;
    const id = addNote(targetFileId);
    setOpenNoteId(id);
  }

  function handleCreateNoteInFile(fileId) {
    setView(fileId);
    const id = addNote(fileId);
    setOpenNoteId(id);
  }

  function openNoteContextMenu(event, note) {
    setNoteMenu({ x: event.clientX, y: event.clientY, note });
  }

  function renameNoteTitle(note) {
    const next = window.prompt('Rename note', note.title);
    if (next && next.trim() && next.trim() !== note.title) {
      updateNote(note.id, { title: next.trim() });
    }
  }

  function confirmDeleteNote(note) {
    if (window.confirm(`Delete "${note.title}" permanently?`)) {
      if (openNoteId === note.id) setOpenNoteId(null);
      deleteNote(note.id);
    }
  }

  return (
    <div className="flex h-screen overflow-hidden text-on-background">
      <Sidebar
        view={view}
        folders={folders}
        files={files}
        onSelectView={setView}
        onCreateFolder={addFolder}
        onRenameFolder={renameFolder}
        onDeleteFolder={deleteFolder}
        onCreateFileInFolder={addFile}
        onRenameFile={renameFile}
        onDeleteFile={deleteFile}
        onCreateNoteInFile={handleCreateNoteInFile}
      />

      <main className="flex-1 ml-0 md:ml-sidebar-width flex flex-col h-screen overflow-hidden">
        <TopBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onCreateNote={handleCreateNote}
        />

        <div className="flex-1 overflow-y-auto p-margin">
          <div className="mb-8">
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-2">
              {heading.title}
            </h2>
            <p className="font-label-lg text-label-lg text-on-surface-variant opacity-70">
              {heading.subtitle}
            </p>
          </div>

          <NoteGrid
            notes={visibleNotes}
            activeNoteId={openNoteId}
            onOpenNote={(note) => setOpenNoteId(note.id)}
            onNoteContextMenu={openNoteContextMenu}
          />
        </div>
      </main>

      {openNote && (
        <NoteEditor
          note={openNote}
          onSave={(updated) => updateNote(updated.id, updated)}
          onDelete={deleteNote}
          onClose={() => setOpenNoteId(null)}
        />
      )}

      {noteMenu && (
        <ContextMenu
          position={{ x: noteMenu.x, y: noteMenu.y }}
          onClose={() => setNoteMenu(null)}
          items={[
            {
              label: 'Open note',
              icon: 'open_in_new',
              onClick: () => setOpenNoteId(noteMenu.note.id),
            },
            {
              label: 'Rename note',
              icon: 'edit',
              onClick: () => renameNoteTitle(noteMenu.note),
            },
            {
              label: 'Delete note',
              icon: 'delete',
              danger: true,
              onClick: () => confirmDeleteNote(noteMenu.note),
            },
          ]}
        />
      )}
    </div>
  );
}

/**
 * Pick the notes that should be visible given the active view and search.
 *
 * Views:
 *   "all"      -> every note
 *   "current"  -> non-locked notes
 *   "locked"   -> only locked notes
 *   <fileId>   -> only notes inside that file
 *
 * The search term filters whichever subset the view produced. Results are
 * sorted most-recently-updated first.
 */
function filterNotes(notes, view, searchTerm) {
  let result;
  if (view === 'all') {
    result = notes;
  } else if (view === 'current') {
    result = notes.filter((note) => !note.locked);
  } else if (view === 'locked') {
    result = notes.filter((note) => note.locked);
  } else {
    // The view is a fileId (or stale id pointing at a deleted file —
    // in which case .filter just returns []).
    result = notes.filter((note) => note.fileId === view);
  }

  if (searchTerm.trim()) {
    const needle = searchTerm.trim().toLowerCase();
    result = result.filter((note) => {
      if (note.locked) return note.title.toLowerCase().includes(needle);
      return (
        note.title.toLowerCase().includes(needle) ||
        note.body.toLowerCase().includes(needle) ||
        note.tags.some((tag) => tag.toLowerCase().includes(needle))
      );
    });
  }

  return [...result].sort((a, b) => b.updatedAt - a.updatedAt);
}

function getHeadingForView(view, folders, files) {
  if (view === 'all') {
    return { title: 'All Notes', subtitle: 'Every databank, encrypted or not.' };
  }
  if (view === 'current') {
    return {
      title: 'Current Notes',
      subtitle: 'Active databanks and working memory.',
    };
  }
  if (view === 'locked') {
    return {
      title: 'Locked Notes',
      subtitle: 'Protected by your password.',
    };
  }
  const file = files.find((f) => f.id === view);
  if (!file) {
    return { title: 'Nothing selected', subtitle: 'Pick a file from the sidebar.' };
  }
  const folder = folders.find((f) => f.id === file.folderId);
  return {
    title: file.name,
    subtitle: folder ? `In ${folder.name}` : 'Notes in this file.',
  };
}
