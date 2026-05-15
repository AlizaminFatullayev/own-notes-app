import { Icon } from './Icon.jsx';

/**
 * Single note card on the dashboard.
 *
 * Three visual variants drive the cyberpunk vibe:
 *   - locked:    green outline, content hidden behind a lock icon
 *   - active:    cyan glow used when the card is highlighted/selected
 *   - default:   plain glass card
 *
 * The variant is decided by the parent so cards stay dumb and
 * predictable — they don't read any shared state directly.
 */
export function NoteCard({ note, active = false, onOpen, onContextMenu }) {
  const variantClasses = note.locked
    ? 'locked-glow cursor-pointer'
    : active
      ? 'cyber-glow-active'
      : 'hover:border-primary-fixed-dim';

  return (
    <button
      type="button"
      onClick={() => onOpen(note)}
      onContextMenu={(event) => {
        event.preventDefault();
        if (onContextMenu) onContextMenu(event, note);
      }}
      className={`cyber-glass ${variantClasses} rounded-lg p-6 relative flex flex-col h-64 text-left transition-colors group`}
    >
      <div className="flex justify-between items-start mb-4 w-full">
        <h3
          className={`font-headline-md text-headline-md ${
            note.locked
              ? 'text-on-surface opacity-50'
              : active
                ? 'text-primary-fixed-dim'
                : 'text-on-surface group-hover:text-primary-fixed-dim transition-colors'
          }`}
        >
          {note.title || 'Untitled note'}
        </h3>
        <Icon
          name={note.locked ? 'lock' : active ? 'edit' : 'description'}
          className={
            note.locked
              ? 'text-tertiary-fixed-dim'
              : active
                ? 'text-primary-fixed-dim'
                : 'text-on-surface-variant opacity-50'
          }
        />
      </div>

      {note.locked ? (
        <div className="flex-1 flex items-center justify-center w-full">
          <div className="text-center">
            <Icon
              name="enhanced_encryption"
              className="text-tertiary-fixed-dim text-4xl mb-2 opacity-50"
            />
            <p className="font-label-lg text-label-lg text-tertiary-fixed-dim">
              SECURE ENCLAVE
            </p>
          </div>
        </div>
      ) : (
        <p className="font-body-md text-body-md text-on-surface-variant line-clamp-3 mb-4 flex-1">
          {note.body || 'Empty note. Click to start writing.'}
        </p>
      )}

      <div className="flex items-center gap-2 mt-auto w-full">
        {note.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="bg-secondary/10 border border-secondary/30 text-secondary font-label-sm text-label-sm px-2 py-1 rounded"
          >
            {tag.toUpperCase()}
          </span>
        ))}
        <span className="text-on-surface-variant font-label-sm text-label-sm opacity-50 ml-auto">
          {formatRelativeTime(note.updatedAt)}
        </span>
      </div>
    </button>
  );
}

function formatRelativeTime(timestamp) {
  const diffMs = Date.now() - timestamp;
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diffMs < minute) return 'just now';
  if (diffMs < hour) return `${Math.floor(diffMs / minute)}m ago`;
  if (diffMs < day) return `${Math.floor(diffMs / hour)}h ago`;
  return `${Math.floor(diffMs / day)}d ago`;
}
