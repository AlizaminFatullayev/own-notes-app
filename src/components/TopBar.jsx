import { Icon } from './Icon.jsx';

/**
 * Top bar with the live search input and a "new note" shortcut.
 *
 * onSearchChange is fired on every keystroke. Filtering is cheap because
 * we work entirely in memory, so debouncing isn't worth the complexity.
 */
export function TopBar({ searchTerm, onSearchChange, onCreateNote }) {
  return (
    <header className="flex justify-between items-center w-full px-margin h-16 bg-surface/70 backdrop-blur-md border-b border-outline-variant/30 sticky top-0 z-30">
      <div className="flex items-center gap-4 flex-1">
        <span className="font-display text-headline-lg font-bold text-primary-fixed-dim tracking-tighter md:hidden">
          CYBERNOTE
        </span>
        <div className="hidden md:flex items-center bg-surface-container rounded px-3 py-1.5 border border-outline-variant/30 w-full max-w-md">
          <Icon name="search" className="text-on-surface-variant mr-2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search databanks..."
            className="bg-transparent border-none outline-none text-on-surface font-label-lg text-label-lg w-full placeholder-on-surface-variant/50 focus:ring-0"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onCreateNote}
        className="flex items-center gap-2 px-4 py-2 border border-primary-fixed-dim/50 text-primary-fixed-dim font-label-lg text-label-lg rounded hover:bg-primary-fixed-dim/10 transition-colors"
      >
        <Icon name="add" className="text-sm" />
        NEW NOTE
      </button>
    </header>
  );
}
