import { Copy, Pin, RotateCcw, Star, Trash2 } from 'lucide-react';
import type { Note, Tag } from '../types/note';
import { getMarkdownPreviewText } from '../utils/markdown';
import { splitHighlightSegments } from '../utils/search';
import { TagBadge } from './TagBadge';

interface NoteCardProps {
  note: Note;
  tags: Tag[];
  isSelected: boolean;
  searchQuery: string;
  selectionMode?: boolean;
  isChecked?: boolean;
  onToggleCheck?: (id: string) => void;
  onSelect: (id: string) => void;
  onPin: (id: string) => void;
  onFavorite: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onRestore?: (id: string) => void;
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const segments = splitHighlightSegments(text, query);
  return (
    <>
      {segments.map((seg, i) =>
        seg.highlighted ? (
          <mark
            key={i}
            className="rounded-xs bg-indigo-500/20 px-0.5 text-[var(--text-primary)] dark:bg-indigo-400/25"
          >
            {seg.text}
          </mark>
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
    </>
  );
}

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHours < 1) return 'Just now';
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function NoteCard({
  note,
  tags,
  isSelected,
  searchQuery,
  selectionMode = false,
  isChecked = false,
  onToggleCheck,
  onSelect,
  onPin,
  onFavorite,
  onDuplicate,
  onDelete,
  onRestore,
}: NoteCardProps) {
  const preview = getMarkdownPreviewText(note.content, 115);
  const noteTags = note.tags
    .map((id) => tags.find((t) => t.id === id))
    .filter((t): t is Tag => Boolean(t));

  return (
    <article
      onClick={() => {
        if (selectionMode && onToggleCheck) {
          onToggleCheck(note.id);
        } else {
          onSelect(note.id);
        }
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (selectionMode && onToggleCheck) {
            onToggleCheck(note.id);
          } else {
            onSelect(note.id);
          }
        }
      }}
      aria-selected={isSelected}
      className={`group relative cursor-pointer rounded-xl border p-3.5 transition-all ${
        isSelected
          ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] shadow-xs'
          : 'border-transparent bg-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface)]/80'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          {selectionMode && (
            <input
              type="checkbox"
              checked={isChecked}
              onChange={() => onToggleCheck?.(note.id)}
              onClick={(e) => e.stopPropagation()}
              aria-label={`Select ${note.title || 'Untitled Note'}`}
              className="mt-1 h-4 w-4 rounded border-[var(--border-subtle)] accent-[#4F46E5]"
            />
          )}
          <h3 className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--text-primary)]">
            <HighlightedText text={note.title || 'Untitled Note'} query={searchQuery} />
          </h3>
        </div>

        {/* Status indicators & quick hover actions */}
        <div className="flex items-center gap-0.5 shrink-0">
          {!note.isTrashed && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPin(note.id);
                }}
                aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}
                title={note.isPinned ? 'Unpin' : 'Pin'}
                className={`rounded p-1 transition-opacity ${
                  note.isPinned
                    ? 'text-[#4F46E5] opacity-100 dark:text-[#818CF8]'
                    : 'text-[var(--text-secondary)] opacity-0 group-hover:opacity-100 hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Pin className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onFavorite(note.id);
                }}
                aria-label={note.isFavorite ? 'Remove favorite' : 'Add favorite'}
                title={note.isFavorite ? 'Remove favorite' : 'Favorite'}
                className={`rounded p-1 transition-opacity ${
                  note.isFavorite
                    ? 'text-amber-500 opacity-100'
                    : 'text-[var(--text-secondary)] opacity-0 group-hover:opacity-100 hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${note.isFavorite ? 'fill-current' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDuplicate(note.id);
                }}
                aria-label="Duplicate note"
                title="Duplicate"
                className="rounded p-1 text-[var(--text-secondary)] opacity-0 transition-opacity group-hover:opacity-100 hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </>
          )}

          {note.isTrashed && onRestore && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRestore(note.id);
              }}
              aria-label="Restore note"
              title="Restore"
              className="rounded p-1 text-emerald-600 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-[var(--bg-secondary)] dark:text-emerald-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(note.id);
            }}
            aria-label={note.isTrashed ? 'Delete permanently' : 'Move to trash'}
            title={note.isTrashed ? 'Delete permanently' : 'Delete'}
            className="rounded p-1 text-[var(--text-secondary)] opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        {preview ? (
          <HighlightedText text={preview} query={searchQuery} />
        ) : (
          <span className="italic opacity-70">No content yet</span>
        )}
      </p>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-secondary)]">
        <span className="tabular-nums">{formatRelativeDate(note.updatedAt)}</span>
        {noteTags.length > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <div className="flex flex-wrap items-center gap-2">
              {noteTags.slice(0, 3).map((tag) => (
                <TagBadge key={tag.id} tag={tag} />
              ))}
              {noteTags.length > 3 && (
                <span className="text-xs text-[var(--text-secondary)]">
                  +{noteTags.length - 3}
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </article>
  );
}
