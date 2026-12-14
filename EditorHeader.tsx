import {
  AlertCircle,
  ArrowLeft,
  Check,
  Columns2,
  Copy,
  Download,
  Eye,
  FileJson,
  FileText,
  Loader2,
  MoreHorizontal,
  PenLine,
  Pin,
  RotateCcw,
  Star,
  Trash2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { AutosaveStatus, EditorMode, Note } from '../types/note';

interface EditorHeaderProps {
  note: Note;
  title: string;
  onTitleChange: (title: string) => void;
  autosaveStatus: AutosaveStatus;
  lastSavedAt: string | null;
  editorMode: EditorMode;
  onEditorModeChange: (mode: EditorMode) => void;
  onTogglePin: () => void;
  onToggleFavorite: () => void;
  onDuplicate: () => void;
  onExportMarkdown: () => void;
  onExportJson: () => void;
  onDelete: () => void;
  onRestore?: () => void;
  onBackToList?: () => void;
}

function formatSavedTime(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function EditorHeader({
  note,
  title,
  onTitleChange,
  autosaveStatus,
  lastSavedAt,
  editorMode,
  onEditorModeChange,
  onTogglePin,
  onToggleFavorite,
  onDuplicate,
  onExportMarkdown,
  onExportJson,
  onDelete,
  onRestore,
  onBackToList,
}: EditorHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const savedTimeText = formatSavedTime(lastSavedAt || note.updatedAt);

  return (
    <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {onBackToList && (
            <button
              type="button"
              onClick={onBackToList}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] lg:hidden shrink-0"
              aria-label="Back to notes list"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Untitled Note"
            disabled={Boolean(note.isTrashed)}
            aria-label="Note title"
            className="min-w-0 flex-1 bg-transparent text-lg font-semibold tracking-tight text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none disabled:opacity-60 sm:text-xl"
          />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Autosave status */}
          <div
            className="hidden items-center gap-1.5 pr-2 text-xs text-[var(--text-secondary)] tabular-nums sm:flex"
            aria-live="polite"
          >
            {autosaveStatus === 'saving' && (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-primary)]" />
                <span>Saving...</span>
              </>
            )}
            {autosaveStatus === 'saved' && (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>
                  All changes saved{savedTimeText ? ` · ${savedTimeText}` : ''}
                </span>
              </>
            )}
            {autosaveStatus === 'error' && (
              <>
                <AlertCircle className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                <span className="text-red-600 dark:text-red-400">Save failed</span>
              </>
            )}
          </div>

          {/* Editor / Split / Preview switcher */}
          <div
            className="flex items-center rounded-lg bg-[var(--bg-secondary)] p-0.5"
            role="group"
            aria-label="Editor view mode"
          >
            <button
              type="button"
              onClick={() => onEditorModeChange('editor')}
              title="Editor only"
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                editorMode === 'editor'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Editor</span>
            </button>
            <button
              type="button"
              onClick={() => onEditorModeChange('split')}
              title="Split view"
              className={`hidden items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 md:flex ${
                editorMode === 'split'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              <span>Split</span>
            </button>
            <button
              type="button"
              onClick={() => onEditorModeChange('preview')}
              title="Preview only"
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                editorMode === 'preview'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Preview</span>
            </button>
          </div>

          {/* Pin button */}
          {!note.isTrashed && (
            <button
              type="button"
              onClick={onTogglePin}
              aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}
              title={note.isPinned ? 'Unpin note' : 'Pin note'}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors shrink-0 ${
                note.isPinned
                  ? 'bg-indigo-500/10 text-[#4F46E5] dark:text-[#818CF8]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Pin className="h-4 w-4" />
            </button>
          )}

          {/* Favorite button */}
          {!note.isTrashed && (
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label={note.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              title={note.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors shrink-0 ${
                note.isFavorite
                  ? 'bg-amber-500/10 text-amber-500'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Star className={`h-4 w-4 ${note.isFavorite ? 'fill-current' : ''}`} />
            </button>
          )}

          {/* More options menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="More options"
              aria-expanded={menuOpen}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] shrink-0"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 z-30 mt-1.5 w-52 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 shadow-xl">
                {note.isTrashed && onRestore ? (
                  <button
                    type="button"
                    onClick={() => {
                      onRestore();
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Restore Note</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onDuplicate();
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                  >
                    <Copy className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                    <span>Duplicate Note</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onExportMarkdown();
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                >
                  <FileText className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                  <span>Export as Markdown (.md)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onExportJson();
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                >
                  <FileJson className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                  <span>Export as JSON (.json)</span>
                </button>

                <div className="my-1 h-px bg-[var(--border-subtle)]" />

                <button
                  type="button"
                  onClick={() => {
                    onDelete();
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{note.isTrashed ? 'Delete Permanently' : 'Move to Trash'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compact mobile autosave bar */}
      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--text-secondary)] tabular-nums sm:hidden">
        {autosaveStatus === 'saving' && (
          <>
            <Loader2 className="h-3 w-3 animate-spin text-[var(--accent-primary)]" />
            <span>Saving...</span>
          </>
        )}
        {autosaveStatus === 'saved' && (
          <>
            <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
            <span>All changes saved{savedTimeText ? ` · ${savedTimeText}` : ''}</span>
          </>
        )}
        {autosaveStatus === 'error' && (
          <>
            <AlertCircle className="h-3 w-3 text-red-600 dark:text-red-400" />
            <span className="text-red-600 dark:text-red-400">Save failed</span>
          </>
        )}
        <Download className="hidden" aria-hidden="true" />
      </div>
    </header>
  );
}
