import { Icon } from './Icon.jsx';

/**
 * Left navigation. Renders the three main views (All / Current / Locked)
 * and the user's folders. Selecting a view or folder calls onSelectView.
 *
 * Views map directly to the segmented filter shown in the design:
 *   - "all":    show every unlocked note
 *   - "current": notes the user has touched recently (the default)
 *   - "locked": only notes flagged as locked
 *   - folderId: any string that matches a folder's id
 */
export function Sidebar({
  view,
  folders,
  onSelectView,
  onCreateFolder,
  onDeleteFolder,
}) {
  function handleCreateFolder() {
    const name = window.prompt('Folder name');
    if (name && name.trim()) onCreateFolder(name.trim());
  }

  function handleDeleteFolder(folder) {
    const confirmed = window.confirm(
      `Delete folder "${folder.name}"? Notes inside will move to All Notes.`,
    );
    if (confirmed) onDeleteFolder(folder.id);
  }

  return (
    <nav className="hidden md:flex flex-col h-screen w-sidebar-width py-margin bg-surface/80 backdrop-blur-xl border-r border-outline-variant/30 fixed left-0 top-0 z-40">
      <div className="px-6 mb-8 flex items-center gap-4">
        <div className="w-10 h-10 rounded cyber-glass flex items-center justify-center border-primary-fixed-dim border">
          <Icon name="terminal" className="text-primary-fixed-dim" />
        </div>
        <div>
          <h1 className="font-display text-headline-md text-primary-fixed-dim tracking-tighter">
            TERMINAL_V1
          </h1>
          <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70">
            Encrypted Session
          </p>
        </div>
      </div>

      <div className="px-6 mb-8">
        <button
          type="button"
          onClick={handleCreateFolder}
          className="w-full py-3 bg-primary-fixed-dim text-[#050505] font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-[0_0_4px_rgba(0,220,230,0.5)] hover:shadow-[0_0_8px_rgba(0,220,230,0.8)] transition-all"
        >
          <Icon name="add" className="text-sm" />
          CREATE FOLDER
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4">
        <ul className="space-y-2 mb-8">
          <SidebarItem
            icon="add_box"
            label="All Notes"
            active={view === 'all'}
            onClick={() => onSelectView('all')}
          />
          <SidebarItem
            icon="description"
            label="Current Notes"
            active={view === 'current'}
            onClick={() => onSelectView('current')}
          />
          <SidebarItem
            icon="lock"
            label="Locked Notes"
            active={view === 'locked'}
            onClick={() => onSelectView('locked')}
          />
        </ul>

        {folders.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 px-4 py-2 font-label-lg text-label-lg text-on-surface-variant opacity-70">
              <Icon name="folder_open" className="text-sm" />
              FOLDERS
            </div>
            <ul className="pl-6 space-y-1 mt-2">
              {folders.map((folder) => (
                <li key={folder.id} className="flex items-center group">
                  <button
                    type="button"
                    onClick={() => onSelectView(folder.id)}
                    className={`flex-1 text-left flex items-center gap-2 py-2 px-2 rounded font-label-sm text-label-sm transition-colors ${
                      view === folder.id
                        ? 'text-primary-fixed-dim'
                        : 'text-on-surface-variant opacity-70 hover:text-primary-fixed'
                    }`}
                  >
                    <Icon name="folder" className="text-xs" />
                    {folder.name}
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete folder ${folder.name}`}
                    onClick={() => handleDeleteFolder(folder)}
                    className="opacity-0 group-hover:opacity-100 text-on-surface-variant hover:text-error px-2 transition-opacity"
                  >
                    <Icon name="close" className="text-xs" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="px-4 mt-auto">
        <ul className="space-y-2">
          <SidebarItem icon="settings" label="Settings" disabled />
          <SidebarItem icon="verified_user" label="Security" disabled />
        </ul>
      </div>
    </nav>
  );
}

function SidebarItem({ icon, label, active = false, disabled = false, onClick }) {
  const baseClasses =
    'w-full text-left flex items-center gap-3 px-4 py-3 font-label-lg text-label-lg rounded transition-colors relative';

  if (active) {
    return (
      <li className="relative">
        <div className="scan-line" />
        <button
          type="button"
          onClick={onClick}
          className={`${baseClasses} text-primary-fixed-dim bg-primary/10 border-r-2 border-primary-fixed-dim shadow-[0_0_8px_rgba(0,220,230,0.4)]`}
        >
          <Icon name={icon} />
          {label}
        </button>
      </li>
    );
  }

  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`${baseClasses} text-on-surface-variant opacity-70 ${
          disabled ? 'cursor-not-allowed' : 'hover:bg-surface-bright hover:text-primary-fixed'
        }`}
      >
        <Icon name={icon} />
        {label}
      </button>
    </li>
  );
}
