import { ArrowUpDown, CheckSquare, Download, FileText, Plus, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNoteStore } from '../store/noteStore';
import type { NavFilter, SortOrder } from '../types/note';
import { filterAndSortNotes } from '../utils/search';
import { ConfirmDialog } from './ConfirmDialog';
import { NoteCard } from './NoteCard';
import { SearchBar } from './SearchBar';

interface NotesListProps {
  heading?: string;
  forcedFilter?: NavFilter;
  onSelectNoteCallback?: (id: string) => void;
}

const FILTER_TABS: { id: NavFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'recent', label: 'Recent' },
  { id: 'pinned', label: 'Pinned' },
  { id: 'favorites', label: 'Favorites' },
];

export function NotesList({
  heading,
  forcedFilter,
  onSelectNoteCallback,
}: NotesListProps) {
  const notes = useNoteStore((s) => s.notes);
  const tags = useNoteStore((s) => s.tags);
  const selectedNoteId = useNoteStore((s) => s.selectedNoteId);
  const storeFilter = useNoteStore((s) => s.activeFilter);
  const selectedTagId = useNoteStore((s) => s.selectedTagId);
  const selectedCategory = useNoteStore((s) => s.selectedCategory);
  const selectedCollection = useNoteStore((s) => s.selectedCollection);
  const searchQuery = useNoteStore((s) => s.searchQuery);
  const sortOrder = useNoteStore((s) => s.sortOrder);

  const createNote = useNoteStore((s) => s.createNote);
  const selectNote = useNoteStore((s) => s.selectNote);
  const pinNote = useNoteStore((s) => s.pinNote);
  const toggleFavorite = useNoteStore((s) => s.toggleFavorite);
  const duplicateNote = useNoteStore((s) => s.duplicateNote);
  const deleteNote = useNoteStore((s) => s.deleteNote);
  const restoreNote = useNoteStore((s) => s.restoreNote);
  const emptyTrash = useNoteStore((s) => s.emptyTrash);
  const searchNotes = useNoteStore((s) => s.searchNotes);
  const setActiveFilter = useNoteStore((s) => s.setActiveFilter);
  const setSelectedTagId = useNoteStore((s) => s.setSelectedTagId);
  const setSelectedCategory = useNoteStore((s) => s.setSelectedCategory);
  const setSelectedCollection = useNoteStore((s) => s.setSelectedCollection);
  const setSortOrder = useNoteStore((s) => s.setSortOrder);
  const exportNotes = useNoteStore((s) => s.exportNotes);

  const activeFilter = forcedFilter ?? storeFilter;

  const [selectionMode, setSelectionMode] = useState(false);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [confirmEmptyTrash, setConfirmEmptyTrash] = useState(false);
  const [pendingPermanentDeleteId, setPendingPermanentDeleteId] = useState<string | null>(null);

  const filteredNotes = useMemo(
    () =>
      filterAndSortNotes({
        notes,
        tags,
        activeFilter,
        searchQuery,
        selectedTagId,
        selectedCategory,
        selectedCollection,
        sortOrder,
      }),
    [
      notes,
      tags,
      activeFilter,
      searchQuery,
      selectedTagId,
      selectedCategory,
      selectedCollection,
      sortOrder,
    ]
  );

  const activeTag = tags.find((t) => t.id === selectedTagId);

  const computedHeading =
    heading ||
    (activeTag
      ? `# ${activeTag.name}`
      : selectedCategory
        ? selectedCategory
        : selectedCollection
          ? selectedCollection
          : activeFilter === 'recent'
            ? 'Recent Notes'
            : activeFilter === 'pinned'
              ? 'Pinned Notes'
              : activeFilter === 'favorites'
                ? 'Favorites'
                : activeFilter === 'trash'
                  ? 'Trash'
                  : 'All Notes');

  const handleToggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectNote = (id: string) => {
    selectNote(id);
    onSelectNoteCallback?.(id);
  };

  const handleCreateNote = () => {
    const created = createNote({
      isPinned: activeFilter === 'pinned',
      isFavorite: activeFilter === 'favorites',
    });
    onSelectNoteCallback?.(created.id);
  };

  return (
    <aside
      aria-label="Notes list"
      className="flex h-full w-full flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-app)] lg:w-[320px] xl:w-[340px] shrink-0"
    >
      {/* Panel Header */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 pt-4 pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-baseline gap-2">
            <h2 className="truncate text-base font-semibold text-[var(--text-primary)]">
              {computedHeading}
            </h2>
            <span className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
              {filteredNotes.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {activeFilter === 'trash' ? (
              filteredNotes.length > 0 && (
                <button
                  type="button"
                  onClick={() => setConfirmEmptyTrash(true)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400 whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Empty Trash</span>
                </button>
              )
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setSelectionMode((prev) => !prev);
                    setCheckedIds([]);
                  }}
                  title="Select multiple notes to export"
                  aria-label="Toggle multi-select"
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                    selectionMode
                      ? 'border-[var(--accent-primary)] bg-indigo-500/10 text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <CheckSquare className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleCreateNote}
                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#4F46E5] px-3 text-xs font-medium text-white transition-colors hover:bg-[#4338CA] dark:bg-[#818CF8] dark:text-slate-950 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>New</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Active organization filter indicator */}
        {(selectedTagId || selectedCategory || selectedCollection) && (
          <div className="mt-2 flex items-center justify-between rounded-lg bg-[var(--bg-secondary)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)]">
            <span>
              Filtered by{' '}
              <strong className="font-medium text-[var(--text-primary)]">
                {activeTag?.name || selectedCategory || selectedCollection}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedTagId(null);
                setSelectedCategory(null);
                setSelectedCollection(null);
              }}
              className="rounded p-0.5 hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              aria-label="Clear active filter"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Search Input */}
        <div className="mt-3">
          <SearchBar value={searchQuery} onChange={searchNotes} />
        </div>

        {/* Filter Tabs + Sort */}
        <div className="mt-3 flex items-center justify-between gap-2">
          {!forcedFilter && activeFilter !== 'trash' ? (
            <div className="flex items-center gap-0.5 rounded-lg bg-[var(--bg-secondary)] p-0.5">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeFilter === tab.id
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          ) : (
            <span className="text-xs text-[var(--text-secondary)]">
              {activeFilter === 'trash'
                ? 'Deleted notes'
                : `Showing ${activeFilter}`}
            </span>
          )}

          <label className="flex items-center gap-1 text-xs text-[var(--text-secondary)] shrink-0">
            <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              aria-label="Sort notes"
              className="bg-transparent text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="title">Title A–Z</option>
            </select>
          </label>
        </div>

        {/* Batch export action bar when selectionMode is active */}
        {selectionMode && (
          <div className="mt-2.5 flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 text-xs">
            <span className="font-medium text-[var(--text-primary)] tabular-nums">
              {checkedIds.length} selected
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={checkedIds.length === 0}
                onClick={() => {
                  exportNotes(checkedIds);
                  setSelectionMode(false);
                  setCheckedIds([]);
                }}
                className="inline-flex items-center gap-1 rounded-md bg-[#4F46E5] px-2.5 py-1 font-medium text-white disabled:opacity-45 dark:bg-[#818CF8] dark:text-slate-950 whitespace-nowrap"
              >
                <Download className="h-3 w-3" />
                <span>Export .md</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectionMode(false);
                  setCheckedIds([]);
                }}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Scrollable Note Cards */}
      <div className="flex-1 space-y-1 overflow-y-auto p-2.5">
        {filteredNotes.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]">
              <FileText className="h-4.5 w-4.5" />
            </div>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {searchQuery ? 'No matching notes' : 'No notes in this view'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {searchQuery
                ? 'Try a different keyword or clear your search filter.'
                : activeFilter === 'trash'
                  ? 'Notes moved to Trash will appear here.'
                  : 'Create a new note to start writing.'}
            </p>
            {searchQuery ? (
              <button
                type="button"
                onClick={() => searchNotes('')}
                className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
              >
                Clear Search
              </button>
            ) : (
              activeFilter !== 'trash' && (
                <button
                  type="button"
                  onClick={handleCreateNote}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#4338CA] dark:bg-[#818CF8] dark:text-slate-950"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Create Note</span>
                </button>
              )
            )}
          </div>
        ) : (
          filteredNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              tags={tags}
              isSelected={note.id === selectedNoteId}
              searchQuery={searchQuery}
              selectionMode={selectionMode}
              isChecked={checkedIds.includes(note.id)}
              onToggleCheck={handleToggleCheck}
              onSelect={handleSelectNote}
              onPin={pinNote}
              onFavorite={toggleFavorite}
              onDuplicate={(id) => {
                const copy = duplicateNote(id);
                if (copy) onSelectNoteCallback?.(copy.id);
              }}
              onDelete={(id) => {
                if (note.isTrashed) {
                  setPendingPermanentDeleteId(id);
                } else {
                  deleteNote(id);
                }
              }}
              onRestore={restoreNote}
            />
          ))
        )}
      </div>

      <ConfirmDialog
        isOpen={confirmEmptyTrash}
        title="Empty Trash permanently?"
        description="All notes currently in the Trash will be permanently deleted and cannot be recovered."
        confirmLabel="Empty Trash"
        onConfirm={() => {
          setConfirmEmptyTrash(false);
          emptyTrash();
        }}
        onCancel={() => setConfirmEmptyTrash(false)}
      />

      <ConfirmDialog
        isOpen={Boolean(pendingPermanentDeleteId)}
        title="Delete note permanently?"
        description="This action cannot be undone. The note will be removed from your local storage."
        confirmLabel="Delete Forever"
        onConfirm={() => {
          if (pendingPermanentDeleteId) {
            deleteNote(pendingPermanentDeleteId, true);
          }
          setPendingPermanentDeleteId(null);
        }}
        onCancel={() => setPendingPermanentDeleteId(null)}
      />
    </aside>
  );
}
