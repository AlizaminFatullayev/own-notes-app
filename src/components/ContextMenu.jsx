import { useEffect, useRef } from 'react';
import { Icon } from './Icon.jsx';

/**
 * Floating menu that renders at a screen coordinate (typically the cursor
 * position from a `contextmenu` event). Closes on outside click or Escape.
 *
 * Props:
 *   position: { x: number, y: number }
 *   items:    Array<{ label, icon?, onClick, danger? }>
 *   onClose:  () => void
 *
 * The parent is responsible for showing/hiding the menu — this component
 * just renders and handles dismissal. Keeping it dumb makes it trivial to
 * reuse for folders, notes, or anything else later on.
 */
export function ContextMenu({ position, items, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    function handleMouseDown(event) {
      if (ref.current && !ref.current.contains(event.target)) onClose();
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      style={{ left: position.x, top: position.y }}
      className="fixed z-[60] cyber-glass rounded shadow-[0_4px_24px_rgba(0,0,0,0.6)] py-1 min-w-[200px] border border-outline-variant/40"
    >
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={() => {
            item.onClick();
            onClose();
          }}
          className={`w-full flex items-center gap-3 px-4 py-2 text-left font-label-sm text-label-sm transition-colors ${
            item.danger
              ? 'text-error hover:bg-error/10'
              : 'text-on-surface-variant hover:text-primary-fixed-dim hover:bg-primary-fixed-dim/10'
          }`}
        >
          {item.icon && <Icon name={item.icon} className="text-sm" />}
          {item.label}
        </button>
      ))}
    </div>
  );
}
