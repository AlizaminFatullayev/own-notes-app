import { useState } from 'react';
import { Icon } from './Icon.jsx';
import { ContextMenu } from './ContextMenu.jsx';

/**
 * Left navigation — a tree of folders, with files nested inside each
 * folder. Files are the leaves you actually open; they hold the notes.
 *
 * Smart views (always at the top):
 *   - "all":     every note
 *   - "current": non-locked notes
 *   - "locked":  only locked notes
 *
 * Beyond those, the active view is a fileId. Clicking a folder name
 * toggles its expand/collapse — folders themselves aren't selectable as
 * views, they're just containers.
 *
 * Right-click anywhere in the tree:
 *   - on a folder → New file · Rename · Delete
 *   - on a file   → New note · Rename · Delete
 */
export function Sidebar({
  view,
  folders,
  files,
  onSelectView,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onCreateFileInFolder,
  onRenameFile,
  onDeleteFile,
  onCreateNoteInFile,
}) {
  const [folderMenu, setFolderMenu] = useState(null);
  const [fileMenu, setFileMenu] = useState(null);

  // Folder IDs whose children are currently hidden. Default state is
  // "everything expanded" — collapsing is opt-in by clicking the folder.
  const [collapsedFolders, setCollapsedFolders] = useState(() => new Set());

  function toggleFolder(folderId) {
    setCollapsedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(folderId)) next.delete(folderId);
      else next.add(folderId);
      return next;
    });
  }

  function handleCreateFolder() {
    const name = window.prompt('Folder name');
    if (name && name.trim()) onCreateFolder(name.trim());
  }

  // --- Folder context menu actions -----------------------------------------
  function openFolderMenu(event, folder) {
    event.preventDefault();
    setFolderMenu({ x: event.clientX, y: event.clientY, folder });
  }

  function createFileInFolder(folder) {
    const name = window.prompt(`New file in "${folder.name}"`);
    if (name && name.trim()) {
      onCreateFileInFolder(folder.id, name.trim());
      // Make sure the folder is open so the user sees what they just made.
      setCollapsedFolders((prev) => {
        const next = new Set(prev);
        next.delete(folder.id);
        return next;
      });
    }
  }

  function renameFolder(folder) {
    const next = window.prompt('Rename folder', folder.name);
    if (next && next.trim() && next.trim() !== folder.name) {
      onRenameFolder(folder.id, next.trim());
    }
  }

  function deleteFolder(folder) {
    const confirmed = window.confirm(
      `Delete folder "${folder.name}" and everything inside it?`,
    );
    if (confirmed) onDeleteFolder(folder.id);
  }

  // --- File context menu actions -------------------------------------------
  function openFileMenu(event, file) {
    event.preventDefault();
    setFileMenu({ x: event.clientX, y: event.clientY, file });
  }

  function renameFile(file) {
    const next = window.prompt('Rename file', file.name);
    if (next && next.trim() && next.trim() !== file.name) {
      onRenameFile(file.id, next.trim());
    }
  }

  function deleteFile(file) {
    const confirmed = window.confirm(
      `Delete file "${file.name}" and its notes?`,
    );
    if (confirmed) onDeleteFile(file.id);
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
            Encrypted Session
          </p>
        </div>
      </div>

      <div className="px-6 mb-6">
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
        <ul className="space-y-1 mb-6">
          <SmartViewItem
            icon="inbox"
            label="All Notes"
            active={view === 'all'}
            onClick={() => onSelectView('all')}
          />
          <SmartViewItem
            icon="bolt"
            label="Current Notes"
            active={view === 'current'}
            onClick={() => onSelectView('current')}
          />
          <SmartViewItem
            icon="lock"
            label="Locked Notes"
            active={view === 'locked'}
            onClick={() => onSelectView('locked')}
          />
        </ul>

        <div className="border-t border-outline-variant/20 pt-4">
          <div className="flex items-center gap-2 px-2 pb-2 font-label-sm text-label-sm text-on-surface-variant opacity-60 tracking-widest">
            <Icon name="folder_open" className="text-sm" />
            WORKSPACE
          </div>

          {folders.length === 0 ? (
            <p className="px-2 py-3 font-body-md text-body-md text-on-surface-variant opacity-50">
              No folders yet. Hit CREATE FOLDER to start.
            </p>
          ) : (
            <ul className="space-y-1">
              {folders.map((folder) => {
                const folderFiles = files.filter((file) => file.folderId === folder.id);
                const collapsed = collapsedFolders.has(folder.id);
                return (
                  <li key={folder.id}>
                    <FolderRow
                      folder={folder}
                      collapsed={collapsed}
                      onToggle={() => toggleFolder(folder.id)}
                      onContextMenu={(event) => openFolderMenu(event, folder)}
                    />
                    {!collapsed && (
                      <ul className="mt-1 mb-2 space-y-0.5 border-l border-outline-variant/30 ml-4 pl-2">
                        {folderFiles.map((file) => (
                          <li key={file.id}>
                            <FileRow
                              file={file}
                              active={view === file.id}
                              onSelect={() => onSelectView(file.id)}
                              onContextMenu={(event) => openFileMenu(event, file)}
                            />
                          </li>
                        ))}
                        {folderFiles.length === 0 && (
                          <li className="px-3 py-1 font-label-sm text-label-sm text-on-surface-variant opacity-40">
                            Right-click for new file
                          </li>
                        )}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="px-4 mt-4 border-t border-outline-variant/20 pt-4">
        <ul className="space-y-1">
          <SmartViewItem icon="settings" label="Settings" disabled />
          <SmartViewItem icon="verified_user" label="Security" disabled />
        </ul>
      </div>

      {folderMenu && (
        <ContextMenu
          position={{ x: folderMenu.x, y: folderMenu.y }}
          onClose={() => setFolderMenu(null)}
          items={[
            {
              label: 'New file in folder',
              icon: 'note_add',
              onClick: () => createFileInFolder(folderMenu.folder),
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

      {fileMenu && (
        <ContextMenu
          position={{ x: fileMenu.x, y: fileMenu.y }}
          onClose={() => setFileMenu(null)}
          items={[
            {
              label: 'New note in file',
              icon: 'add',
              onClick: () => onCreateNoteInFile(fileMenu.file.id),
            },
            {
              label: 'Rename file',
              icon: 'edit',
              onClick: () => renameFile(fileMenu.file),
            },
            {
              label: 'Delete file',
              icon: 'delete',
              danger: true,
              onClick: () => deleteFile(fileMenu.file),
            },
          ]}
        />
      )}
    </nav>
  );
}

/* ---------------------------------------------------------------------------
   Sidebar row components.
   Pulled out so the main render reads top-to-bottom without nested ternaries
   for active vs idle styling.
   ------------------------------------------------------------------------- */

function SmartViewItem({ icon, label, active = false, disabled = false, onClick }) {
  if (active) {
    return (
      <li className="relative">
        <div className="scan-line" />
        <button
          type="button"
          onClick={onClick}
          className="w-full text-left flex items-center gap-3 px-4 py-2.5 font-label-lg text-label-lg rounded text-primary-fixed-dim bg-primary/10 border-r-2 border-primary-fixed-dim shadow-[0_0_8px_rgba(0,220,230,0.4)]"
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
        className={`w-full text-left flex items-center gap-3 px-4 py-2.5 font-label-lg text-label-lg rounded text-on-surface-variant opacity-70 transition-colors ${
          disabled ? 'cursor-not-allowed' : 'hover:bg-surface-bright hover:text-primary-fixed hover:opacity-100'
        }`}
      >
        <Icon name={icon} />
        {label}
      </button>
    </li>
  );
}

function FolderRow({ folder, collapsed, onToggle, onContextMenu }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      onContextMenu={onContextMenu}
      className="w-full text-left flex items-center gap-2 px-2 py-2 rounded font-body-md text-body-md font-semibold text-on-surface hover:bg-surface-bright transition-colors group"
    >
      <Icon
        name={collapsed ? 'chevron_right' : 'expand_more'}
        className="text-sm text-on-surface-variant"
      />
      <Icon
        name={collapsed ? 'folder' : 'folder_open'}
        className="text-primary-fixed-dim"
      />
      <span className="flex-1 truncate">{folder.name}</span>
    </button>
  );
}

function FileRow({ file, active, onSelect, onContextMenu }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      onContextMenu={onContextMenu}
      className={`w-full text-left flex items-center gap-2 px-3 py-2 rounded font-body-md text-body-md transition-colors ${
        active
          ? 'bg-primary-fixed-dim/15 text-primary-fixed-dim border-l-2 border-primary-fixed-dim shadow-[0_0_6px_rgba(0,220,230,0.3)]'
          : 'text-on-surface-variant hover:bg-surface-bright hover:text-on-surface'
      }`}
    >
      <Icon name="article" className="text-sm" />
      <span className="flex-1 truncate">{file.name}</span>
    </button>
  );
}
