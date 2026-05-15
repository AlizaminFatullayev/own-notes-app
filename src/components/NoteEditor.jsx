import { useEffect, useState } from 'react';
import { Icon } from './Icon.jsx';
import { decryptText, encryptText, hashPassword } from '../lib/crypto.js';

/**
 * Full-screen modal for viewing and editing a single note.
 *
 * The editor keeps a local draft of title/body so typing is snappy and the
 * parent only sees the final value when the user clicks Save. Tags can be
 * added by typing into the tag field and pressing Enter or comma.
 *
 * Locked notes:
 *   - If the note arrives locked, we show an "Unlock" gate first.
 *   - Lock/Unlock buttons let the user toggle the locked state. Locking
 *     asks for a password and encrypts the body; unlocking asks for the
 *     password and decrypts it back.
 */
export function NoteEditor({ note, onClose, onSave, onDelete }) {
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);
  const [tags, setTags] = useState(note.tags);
  const [tagDraft, setTagDraft] = useState('');

  const [unlocked, setUnlocked] = useState(!note.locked);
  const [unlockPassword, setUnlockPassword] = useState('');
  const [unlockError, setUnlockError] = useState('');

  // Re-sync local state if the parent swaps to a different note while the
  // editor is mounted (e.g. user opens a second card from a search result).
  useEffect(() => {
    setTitle(note.title);
    setBody(note.body);
    setTags(note.tags);
    setTagDraft('');
    setUnlocked(!note.locked);
    setUnlockPassword('');
    setUnlockError('');
  }, [note.id]);

  async function handleUnlock(event) {
    event.preventDefault();
    try {
      const expected = await hashPassword(unlockPassword);
      if (expected !== note.passwordHash) {
        setUnlockError('Incorrect password.');
        return;
      }
      const plain = await decryptText(note.body, unlockPassword);
      setBody(plain);
      setUnlocked(true);
    } catch (_err) {
      setUnlockError('Could not decrypt this note.');
    }
  }

  function addTagFromDraft() {
    const next = tagDraft.trim().toLowerCase();
    if (!next) return;
    if (tags.includes(next)) {
      setTagDraft('');
      return;
    }
    setTags([...tags, next]);
    setTagDraft('');
  }

  function handleTagKeyDown(event) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addTagFromDraft();
    }
  }

  async function handleToggleLock() {
    if (note.locked) {
      // The note is currently locked AND unlocked-in-memory. Remove the
      // lock entirely so it stores as plain text again.
      onSave({
        ...note,
        title,
        body,
        tags,
        locked: false,
        passwordHash: null,
      });
      onClose();
      return;
    }

    const password = window.prompt('Set a password for this note');
    if (!password) return;
    const confirm = window.prompt('Confirm the password');
    if (password !== confirm) {
      window.alert('Passwords did not match.');
      return;
    }
    const encrypted = await encryptText(body, password);
    const passwordHash = await hashPassword(password);
    onSave({
      ...note,
      title,
      tags,
      body: encrypted,
      locked: true,
      passwordHash,
    });
    onClose();
  }

  function handleSave() {
    onSave({ ...note, title, body, tags });
    onClose();
  }

  function handleDelete() {
    if (window.confirm('Delete this note permanently?')) {
      onDelete(note.id);
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-6">
      <div className="cyber-glass rounded-lg w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center px-6 py-4 border-b border-outline-variant/30">
          <span className="font-label-lg text-label-lg text-primary-fixed-dim">
            {note.locked && !unlocked ? 'ENCRYPTED NOTE' : 'EDIT NOTE'}
          </span>
          <button
            type="button"
            aria-label="Close editor"
            onClick={onClose}
            className="text-on-surface-variant hover:text-primary-fixed-dim"
          >
            <Icon name="close" />
          </button>
        </div>

        {note.locked && !unlocked ? (
          <form onSubmit={handleUnlock} className="p-8 flex flex-col gap-4">
            <Icon
              name="enhanced_encryption"
              className="text-tertiary-fixed-dim text-5xl mx-auto"
            />
            <p className="text-center font-label-lg text-label-lg text-tertiary-fixed-dim">
              SECURE ENCLAVE — PASSWORD REQUIRED
            </p>
            <input
              type="password"
              autoFocus
              value={unlockPassword}
              onChange={(event) => setUnlockPassword(event.target.value)}
              placeholder="Password"
              className="bg-surface-container border border-outline-variant/30 rounded px-3 py-2 text-on-surface font-body-md outline-none focus:border-primary-fixed-dim"
            />
            {unlockError && (
              <p className="text-error font-label-sm text-label-sm">{unlockError}</p>
            )}
            <button
              type="submit"
              className="bg-primary-fixed-dim text-[#050505] py-3 font-label-lg text-label-lg"
            >
              UNLOCK
            </button>
          </form>
        ) : (
          <>
            <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-4">
              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Title"
                className="bg-transparent border-b border-outline-variant/30 pb-2 text-headline-lg font-headline-lg text-on-surface outline-none focus:border-primary-fixed-dim"
              />

              <textarea
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="Start writing..."
                className="bg-surface-container/40 border border-outline-variant/30 rounded p-4 min-h-[320px] font-body-md text-body-md text-on-surface outline-none focus:border-primary-fixed-dim resize-y"
              />

              <div>
                <div className="flex flex-wrap gap-2 mb-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="bg-secondary/10 border border-secondary/30 text-secondary font-label-sm text-label-sm px-2 py-1 rounded flex items-center gap-1"
                    >
                      {tag.toUpperCase()}
                      <button
                        type="button"
                        aria-label={`Remove tag ${tag}`}
                        onClick={() => setTags(tags.filter((t) => t !== tag))}
                      >
                        <Icon name="close" className="text-xs" />
                      </button>
                    </span>
                  ))}
                </div>
                <input
                  type="text"
                  value={tagDraft}
                  onChange={(event) => setTagDraft(event.target.value)}
                  onKeyDown={handleTagKeyDown}
                  onBlur={addTagFromDraft}
                  placeholder="Add tag and press Enter"
                  className="bg-surface-container border border-outline-variant/30 rounded px-3 py-2 text-on-surface font-label-sm text-label-sm outline-none focus:border-primary-fixed-dim w-full max-w-xs"
                />
              </div>
            </div>

            <div className="flex justify-between items-center px-6 py-4 border-t border-outline-variant/30">
              <button
                type="button"
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 text-error font-label-lg text-label-lg hover:bg-error/10 rounded transition-colors"
              >
                <Icon name="delete" className="text-sm" />
                DELETE
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleLock}
                  className="flex items-center gap-2 px-4 py-2 border border-tertiary-fixed-dim/50 text-tertiary-fixed-dim font-label-lg text-label-lg rounded hover:bg-tertiary-fixed-dim/10 transition-colors"
                >
                  <Icon name={note.locked ? 'lock_open' : 'lock'} className="text-sm" />
                  {note.locked ? 'REMOVE LOCK' : 'LOCK NOTE'}
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-4 py-2 bg-primary-fixed-dim text-[#050505] font-label-lg text-label-lg rounded"
                >
                  SAVE
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
