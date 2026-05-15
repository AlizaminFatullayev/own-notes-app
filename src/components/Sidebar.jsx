import { useState } from 'react';
import { Icon } from './Icon.jsx';
import { ContextMenu } from './ContextMenu.jsx';

/**
 * Left navigation. Renders the three main views (All / Current / Locked)
 * and the user's folders. Selecting a view or folder calls onSelectView.
 *
 * Views map directly to the segmented filter shown in the design:
 *   - "all":    show every unlocked note
 *   - "current": notes the user has touched recently (the default)
 *   - "locked": only notes flagged as locked
 *   - folderId: any string that matches a folder's id
 *
 * Right-clicking a folder opens a context menu with the usual actions:
 * create a new note inside it, rename it, or delete it.
 */
export function Sidebar({
  view,
  folders,
  onSelectView,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onCreateNoteInFolder,
}) {
  // { x, y, folder } when the folder context menu is open, otherwise null.
  const [folderMenu, setFolderMenu] = useState(null);

  function handleCreateFolder() {
    const name = window.prompt('Folder name');
    if (name && name.trim()) onCreateFolder(name.trim());
  }

  function openFolderMenu(event, folder) {
    event.preventDefault();
    setFolderMenu({ x: event.clientX, y: event.clientY, folder });
  }

  function renameFolder(folder) {
    const next = window.prompt('Rename folder', folder.name);
    if (next && next.trim() && next.trim() !== folder.name) {
      onRenameFolder(folder.id, next.trim());
    }
  }

  function deleteFolder(folder) {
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
            cyber
          </h1>
          <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70">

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
                <li key={folder.id}>
                  <button
                    type="button"
                    onClick={() => onSelectView(folder.id)}
                    onContextMenu={(event) => openFolderMenu(event, folder)}
                    className={`w-full text-left flex items-center gap-2 py-2 px-2 rounded font-label-sm text-label-sm transition-colors ${
                      view === folder.id
                        ? 'text-primary-fixed-dim bg-primary/10'
                        : 'text-on-surface-variant opacity-70 hover:text-primary-fixed'
                    }`}
                  >
                    <Icon name="folder" className="text-xs" />
                    {folder.name}
                  </button>
                </li>
              ))}
            </ul>
            <p className="px-4 mt-3 font-label-sm text-label-sm text-on-surface-variant opacity-40">
              Tip: right-click a folder for options.
            </p>
          </div>
        )}
      </div>

      <div className="px-4 mt-auto">
        <ul className="space-y-2">
          <SidebarItem icon="settings" label="Settings" disabled />
          <SidebarItem icon="verified_user" label="Security" disabled />
        </ul>
      </div>

      {folderMenu && (
        <ContextMenu
          position={{ x: folderMenu.x, y: folderMenu.y }}
          onClose={() => setFolderMenu(null)}
          items={[
            {
              label: 'New note in folder',
              icon: 'add',
              onClick: () => onCreateNoteInFolder(folderMenu.folder.id),
            },
            {
              label: 'Rename folder',
              icon: 'edit',
              onClick: () => renameFolder(folderMenu.folder),
            },
            {
              label: 'Delete folder',
              icon: 'delete',
              danger: true,
              onClick: () => deleteFolder(folderMenu.folder),
            },
          ]}
        />
      )}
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
