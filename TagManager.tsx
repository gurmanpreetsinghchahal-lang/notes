import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { TAG_PALETTE, useNoteStore } from '../store/noteStore';
import { ConfirmDialog } from './ConfirmDialog';

interface TagManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TagManager({ isOpen, onClose }: TagManagerProps) {
  const tags = useNoteStore((s) => s.tags);
  const notes = useNoteStore((s) => s.notes);
  const addTag = useNoteStore((s) => s.addTag);
  const renameTag = useNoteStore((s) => s.renameTag);
  const deleteTag = useNoteStore((s) => s.deleteTag);

  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(TAG_PALETTE[0]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingColor, setEditingColor] = useState(TAG_PALETTE[0]);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  if (!isOpen) return null;

  const activeNotes = notes.filter((n) => !n.isTrashed);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagName.trim()) return;
    addTag(newTagName, newTagColor);
    setNewTagName('');
  };

  const startEdit = (id: string, name: string, color: string) => {
    setEditingId(id);
    setEditingName(name);
    setEditingColor(color);
  };

  const saveEdit = () => {
    if (editingId && editingName.trim()) {
      renameTag(editingId, editingName, editingColor);
    }
    setEditingId(null);
  };

  const pendingDeleteTag = tags.find((t) => t.id === pendingDeleteId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tag-manager-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h2
              id="tag-manager-title"
              className="text-base font-semibold text-[var(--text-primary)]"
            >
              Manage Tags
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Create, rename, or remove tags across your notes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
            aria-label="Close tag manager"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Create Tag Form */}
        <form onSubmit={handleCreate} className="mt-4 space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder="New tag name..."
              className="h-9 min-w-0 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!newTagName.trim()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 text-sm font-medium text-white transition-colors hover:bg-[#4338CA] disabled:opacity-50 dark:bg-[#818CF8] dark:text-slate-950 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>Create Tag</span>
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-secondary)]">Color:</span>
            <div className="flex items-center gap-1.5">
              {TAG_PALETTE.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setNewTagColor(color)}
                  aria-label={`Select color ${color}`}
                  className={`h-5 w-5 rounded transition-transform ${
                    newTagColor === color
                      ? 'scale-110 ring-2 ring-[var(--text-primary)] ring-offset-2 ring-offset-[var(--bg-surface)]'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </form>

        {/* Tag List */}
        <div className="mt-5 max-h-64 divide-y divide-[var(--border-subtle)] overflow-y-auto rounded-lg border border-[var(--border-subtle)]">
          {tags.length === 0 ? (
            <div className="p-6 text-center text-sm text-[var(--text-secondary)]">
              No tags created yet.
            </div>
          ) : (
            tags.map((tag) => {
              const count = activeNotes.filter((n) => n.tags.includes(tag.id)).length;
              const isEditing = editingId === tag.id;

              return (
                <div
                  key={tag.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                >
                  {isEditing ? (
                    <div className="flex flex-1 items-center gap-2">
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit();
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        autoFocus
                        className="h-8 min-w-0 flex-1 rounded-md border border-[var(--accent-primary)] bg-[var(--bg-surface)] px-2.5 text-sm text-[var(--text-primary)] focus:outline-none"
                      />
                      <div className="flex items-center gap-1">
                        {TAG_PALETTE.slice(0, 5).map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setEditingColor(c)}
                            className={`h-4 w-4 rounded ${
                              editingColor === c ? 'ring-2 ring-[var(--text-primary)]' : ''
                            }`}
                            style={{ backgroundColor: c }}
                            aria-label={`Color ${c}`}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={saveEdit}
                        className="rounded-md p-1.5 text-emerald-600 hover:bg-[var(--bg-secondary)] dark:text-emerald-400"
                        aria-label="Save tag"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]"
                        aria-label="Cancel edit"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 rounded-[3px] shrink-0"
                          style={{ backgroundColor: tag.color }}
                        />
                        <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {tag.name}
                        </span>
                        <span className="text-xs text-[var(--text-secondary)] tabular-nums">
                          {count} {count === 1 ? 'note' : 'notes'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(tag.id, tag.name, tag.color)}
                          className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                          aria-label={`Rename ${tag.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(tag.id)}
                          className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
                          aria-label={`Delete ${tag.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(pendingDeleteId)}
        title={`Delete tag "${pendingDeleteTag?.name ?? ''}"?`}
        description="The tag will be removed from all notes, while your note contents remain intact."
        confirmLabel="Delete Tag"
        onConfirm={() => {
          if (pendingDeleteId) deleteTag(pendingDeleteId);
          setPendingDeleteId(null);
        }}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  );
}
