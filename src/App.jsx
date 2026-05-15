import { useMemo, useState } from 'react';
import { Sidebar } from './components/Sidebar.jsx';
import { TopBar } from './components/TopBar.jsx';
import { NoteGrid } from './components/NoteGrid.jsx';
import { NoteEditor } from './components/NoteEditor.jsx';
import { ContextMenu } from './components/ContextMenu.jsx';
import { useNotes } from './hooks/useNotes.js';

/**
 * Top-level component. Holds the bits of UI state that don't belong in
 * persistence (the current view, the search term, which note is open,
 * which note has its context menu open) and delegates everything else to
 * specialised components.
 */
export default function App() {
  const {
    notes,
    folders,
    addNote,
    updateNote,
    deleteNote,
    addFolder,
    renameFolder,
    deleteFolder,
  } = useNotes();

  const [view, setView] = useState('current');
  const [searchTerm, setSearchTerm] = useState('');
  const [openNoteId, setOpenNoteId] = useState(null);

  // Right-click menu for note cards. Stored at the top level so a menu
  // opened on one card stays open even if the underlying list re-renders.
  const [noteMenu, setNoteMenu] = useState(null);

  const visibleNotes = useMemo(
    () => filterNotes(notes, view, searchTerm),
    [notes, view, searchTerm],
  );

  const openNote = openNoteId ? notes.find((note) => note.id === openNoteId) : null;
  const heading = getHeadingForView(view, folders);

  // If a folder is the active view, drop new notes straight into it. The
  // top-bar "NEW NOTE" button and the in-grid empty-state both use this.
  function handleCreateNote() {
    const targetFolderId = folders.some((folder) => folder.id === view) ? view : null;
    const id = addNote(targetFolderId);
    setOpenNoteId(id);
  }

  function handleCreateNoteInFolder(folderId) {
    setView(folderId);
    const id = addNote(folderId);
    setOpenNoteId(id);
  }

  function openNoteContextMenu(event, note) {
    setNoteMenu({ x: event.clientX, y: event.clientY, note });
  }

  function renameNote(note) {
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
        onSelectView={setView}
        onCreateFolder={addFolder}
        onRenameFolder={renameFolder}
        onDeleteFolder={deleteFolder}
        onCreateNoteInFolder={handleCreateNoteInFolder}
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
              onClick: () => renameNote(noteMenu.note),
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
 *   "current"  -> non-locked notes, sorted by most recently updated
 *   "locked"   -> only locked notes
 *   <folderId> -> only notes in that folder
 *
 * The search term filters whichever subset the view produced.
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
    result = notes.filter((note) => note.folderId === view);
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

function getHeadingForView(view, folders) {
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
  const folder = folders.find((f) => f.id === view);
  return {
    title: folder ? folder.name : 'Folder',
    subtitle: 'Notes inside this folder.',
  };
}
