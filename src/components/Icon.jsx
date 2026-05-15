/**
 * Thin wrapper around Google's Material Symbols font.
 *
 * Usage: <Icon name="add" /> renders the "add" glyph.
 * Pass `className` to size or recolor it: <Icon name="lock" className="text-lg" />
 */
export function Icon({ name, className = '' }) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}
