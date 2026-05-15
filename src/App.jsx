import { useMemo, useState } from 'react';
import { Sidebar } from './components/Sidebar.jsx';
import { TopBar } from './components/TopBar.jsx';
import { NoteGrid } from './components/NoteGrid.jsx';
import { NoteEditor } from './components/NoteEditor.jsx';
import { useNotes } from './hooks/useNotes.js';

/**
 * Top-level component. Holds the bits of UI state that don't belong in
 * persistence (the current view, the search term, which note is open) and
 * delegates everything else to specialised components.
 */
export default function App() {
  const { notes, folders, addNote, updateNote, deleteNote, addFolder, deleteFolder } =
    useNotes();

  const [view, setView] = useState('current');
  const [searchTerm, setSearchTerm] = useState('');
  const [openNoteId, setOpenNoteId] = useState(null);

  const visibleNotes = useMemo(
    () => filterNotes(notes, view, searchTerm),
    [notes, view, searchTerm],
  );

  const openNote = openNoteId ? notes.find((note) => note.id === openNoteId) : null;
  const heading = getHeadingForView(view, folders);

  function handleCreateNote() {
    const id = addNote(view.startsWith('folder') ? null : null);
    setOpenNoteId(id);
  }

  return (
    <div className="flex h-screen overflow-hidden text-on-background">
      <Sidebar
        view={view}
        folders={folders}
        onSelectView={setView}
        onCreateFolder={addFolder}
        onDeleteFolder={deleteFolder}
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
