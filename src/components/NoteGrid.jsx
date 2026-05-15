import { NoteCard } from './NoteCard.jsx';

/**
 * Grid of NoteCard components. Stays purely presentational — receives the
 * list of notes from the parent and bubbles `onOpen` back up.
 */
export function NoteGrid({ notes, activeNoteId, onOpenNote, onNoteContextMenu }) {
  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant opacity-60">
        <p className="font-label-lg text-label-lg">NO NOTES IN THIS DATABANK</p>
        <p className="font-body-md text-body-md mt-2">Hit "NEW NOTE" to create one.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
      {notes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          active={note.id === activeNoteId}
          onOpen={onOpenNote}
          onContextMenu={onNoteContextMenu}
        />
      ))}
    </div>
  );
}
