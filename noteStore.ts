import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  ActivePage,
  AutosaveStatus,
  EditorMode,
  EditorPreferences,
  NavFilter,
  Note,
  SortOrder,
  Tag,
  ThemeMode,
  ToastItem,
} from '../types/note';
import { exportCollectionAsJson, exportMultipleNotesAsMarkdown } from '../utils/importExport';

const nowIso = () => new Date().toISOString();
const hoursAgoIso = (hours: number) =>
  new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

export const INITIAL_TAGS: Tag[] = [
  { id: 'tag-arch', name: 'Architecture', color: '#4F46E5' },
  { id: 'tag-design', name: 'Design', color: '#0D9488' },
  { id: 'tag-product', name: 'Product', color: '#D97706' },
  { id: 'tag-research', name: 'Research', color: '#0284C7' },
];

export const INITIAL_NOTES: Note[] = [
  {
    id: 'note-welcome',
    title: 'Welcome to SapphireIQ Notes',
    content: `# Welcome to SapphireIQ Notes

A calm, distraction-free Markdown workspace designed for focused writing and effortless organization.

## Key Capabilities

- **Live Split Preview** — Write Markdown on the left and review formatted prose on the right.
- **Smart Selection Toolbar** — Highlight text and apply **bold**, *italic*, <u>underline</u>, ~~strikethrough~~, or \`inline code\`.
- **Automatic Persistence** — Every edit saves locally in your browser with real-time save status.
- **Portable Backups** — Export individual \`.md\` files or your full \`.json\` library anytime.

> Great writing tools disappear when you think, and surface structure only when you need it.

### Quick Formatting Reference

| Shortcut | Action | Markdown |
| --- | --- | --- |
| Ctrl/Cmd + B | Bold | \`**text**\` |
| Ctrl/Cmd + I | Italic | \`*text*\` |
| Ctrl/Cmd + U | Underline | \`<u>text</u>\` |
| Ctrl/Cmd + K | Insert Link | \`[label](url)\` |
| Ctrl/Cmd + S | Save Now | Debounced autosave |

### Checklist

- [x] Explore the three-panel workspace
- [ ] Try switching between Editor, Split, and Preview modes
- [ ] Create your first custom tag in the sidebar`,
    tags: ['tag-product', 'tag-design'],
    category: 'Workspace',
    collection: 'Getting Started',
    isPinned: true,
    isFavorite: true,
    isTrashed: false,
    trashedAt: null,
    createdAt: hoursAgoIso(72),
    updatedAt: hoursAgoIso(1),
  },
  {
    id: 'note-architecture',
    title: 'Q4 Knowledge Base Architecture',
    content: `# Q4 Knowledge Base Architecture

## Local-First Storage Strategy

All notes and tag metadata are stored synchronously in \`localStorage\` via Zustand persistence, ensuring zero-latency startup and offline reliability.

\`\`\`typescript
interface WorkspaceSnapshot {
  notes: Note[];
  tags: Tag[];
  updatedAt: string;
}
\`\`\`

### Milestones

1. Complete unified search across titles, content, and tag labels.
2. Validate JSON backup restoration with duplicate ID collision protection.
3. Refine responsive mobile drawer and touch-friendly formatting controls.`,
    tags: ['tag-arch', 'tag-product'],
    category: 'Engineering',
    collection: 'Core Docs',
    isPinned: false,
    isFavorite: true,
    isTrashed: false,
    trashedAt: null,
    createdAt: hoursAgoIso(48),
    updatedAt: hoursAgoIso(6),
  },
  {
    id: 'note-editorial',
    title: 'Editorial Typography & Spacing Notes',
    content: `# Editorial Typography & Spacing Notes

When designing long-form reading surfaces:

- Maintain a comfortable line measure around **65ch–75ch** so eyes track effortlessly across lines.
- Pair crisp geometric sans UI controls with readable prose spacing (\`line-height: 1.7\`).
- Keep metadata quiet and unboxed—use subtle separators rather than visual clutter.

---

### Palette Contrast Targets

| Surface | Light Mode | Dark Mode |
| --- | --- | --- |
| Background | \`#F8FAFC\` | \`#0B0F19\` |
| Main Surface | \`#FFFFFF\` | \`#151C2B\` |
| Primary Accent | \`#4F46E5\` | \`#818CF8\` |`,
    tags: ['tag-design', 'tag-research'],
    category: 'Design',
    collection: 'Core Docs',
    isPinned: false,
    isFavorite: false,
    isTrashed: false,
    trashedAt: null,
    createdAt: hoursAgoIso(28),
    updatedAt: hoursAgoIso(14),
  },
  {
    id: 'note-reading',
    title: 'Weekend Reading & Synthesis',
    content: `# Weekend Reading & Synthesis

Notes gathered from essays on hypertext, personal knowledge graphs, and calm software craftsmanship.

## Takeaways

- Tools for thought should privilege **speed of capture** over rigid folder hierarchies.
- Tags allow a single note to belong to multiple contexts simultaneously.
- Plain-text Markdown ensures your writing remains readable decades from now.`,
    tags: ['tag-research'],
    category: 'Personal',
    collection: 'Journal',
    isPinned: false,
    isFavorite: false,
    isTrashed: false,
    trashedAt: null,
    createdAt: hoursAgoIso(12),
    updatedAt: hoursAgoIso(10),
  },
];

export const DEFAULT_EDITOR_PREFERENCES: EditorPreferences = {
  useMonospace: false,
  fontSize: 'base',
  defaultEditorMode: 'split',
  autosaveDelayMs: 600,
  spellCheck: true,
};

export const TAG_PALETTE = [
  '#4F46E5',
  '#0D9488',
  '#D97706',
  '#E11D48',
  '#0284C7',
  '#7C3AED',
  '#059669',
  '#64748B',
];

export interface NoteStoreState {
  notes: Note[];
  tags: Tag[];
  selectedNoteId: string | null;
  activeFilter: NavFilter;
  activePage: ActivePage;
  selectedTagId: string | null;
  selectedCategory: string | null;
  selectedCollection: string | null;
  searchQuery: string;
  sortOrder: SortOrder;
  theme: ThemeMode;
  editorMode: EditorMode;
  editorPreferences: EditorPreferences;
  autosaveStatus: AutosaveStatus;
  lastSavedAt: string | null;
  sidebarCollapsed: boolean;
  toasts: ToastItem[];

  // Actions
  createNote: (partial?: Partial<Note>) => Note;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string, permanent?: boolean) => void;
  restoreNote: (id: string) => void;
  emptyTrash: () => void;
  duplicateNote: (id: string) => Note | null;
  selectNote: (id: string | null) => void;
  pinNote: (id: string) => void;
  toggleFavorite: (id: string) => void;

  addTag: (name: string, color?: string) => Tag | null;
  renameTag: (id: string, name: string, color?: string) => void;
  deleteTag: (id: string) => void;
  addTagToNote: (noteId: string, tagId: string) => void;
  removeTagFromNote: (noteId: string, tagId: string) => void;

  searchNotes: (query: string) => void;
  setActiveFilter: (filter: NavFilter) => void;
  setActivePage: (page: ActivePage) => void;
  setSelectedTagId: (tagId: string | null) => void;
  setSelectedCategory: (category: string | null) => void;
  setSelectedCollection: (collection: string | null) => void;
  setSortOrder: (sortOrder: SortOrder) => void;

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setEditorMode: (mode: EditorMode) => void;
  setEditorPreferences: (prefs: Partial<EditorPreferences>) => void;
  setAutosaveStatus: (status: AutosaveStatus, savedAt?: string) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;

  importNotes: (incomingNotes: Note[], incomingTags?: Tag[]) => number;
  exportNotes: (noteIds?: string[]) => void;
  clearAllData: () => void;

  addToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;
}

const makeId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

export const useNoteStore = create<NoteStoreState>()(
  persist(
    (set, get) => ({
      notes: INITIAL_NOTES,
      tags: INITIAL_TAGS,
      selectedNoteId: INITIAL_NOTES[0].id,
      activeFilter: 'all',
      activePage: 'notes',
      selectedTagId: null,
      selectedCategory: null,
      selectedCollection: null,
      searchQuery: '',
      sortOrder: 'newest',
      theme: 'light',
      editorMode: 'split',
      editorPreferences: DEFAULT_EDITOR_PREFERENCES,
      autosaveStatus: 'saved',
      lastSavedAt: nowIso(),
      sidebarCollapsed: false,
      toasts: [],

      createNote: (partial) => {
        const timestamp = nowIso();
        const state = get();
        const newNote: Note = {
          id: makeId(),
          title: partial?.title ?? 'Untitled Note',
          content: partial?.content ?? '',
          tags: partial?.tags ?? (state.selectedTagId ? [state.selectedTagId] : []),
          category: partial?.category ?? state.selectedCategory ?? undefined,
          collection: partial?.collection ?? state.selectedCollection ?? undefined,
          isPinned:
            partial?.isPinned ??
            (state.activeFilter === 'pinned' || state.activePage === 'pinned'),
          isFavorite:
            partial?.isFavorite ??
            (state.activeFilter === 'favorites' || state.activePage === 'favorites'),
          isTrashed: false,
          trashedAt: null,
          createdAt: timestamp,
          updatedAt: timestamp,
        };

        set((s) => ({
          notes: [newNote, ...s.notes],
          selectedNoteId: newNote.id,
          activeFilter: s.activeFilter === 'trash' ? 'all' : s.activeFilter,
          activePage: s.activePage === 'settings' ? 'notes' : s.activePage,
          autosaveStatus: 'saved',
          lastSavedAt: timestamp,
        }));

        get().addToast('Note created', 'success');
        return newNote;
      },

      updateNote: (id, updates) => {
        const timestamp = nowIso();
        let writeSucceeded = true;

        try {
          set((s) => ({
            notes: s.notes.map((note) =>
              note.id === id
                ? {
                    ...note,
                    ...updates,
                    updatedAt: updates.updatedAt ?? timestamp,
                  }
                : note
            ),
            autosaveStatus: 'saved',
            lastSavedAt: timestamp,
          }));
        } catch {
          writeSucceeded = false;
          set({ autosaveStatus: 'error' });
        }

        if (!writeSucceeded) {
          get().addToast('Save failed — storage limit reached', 'error');
        }
      },

      deleteNote: (id, permanent = false) => {
        const state = get();
        const target = state.notes.find((n) => n.id === id);
        if (!target) return;

        const shouldDeletePermanently = permanent || Boolean(target.isTrashed);
        const timestamp = nowIso();

        if (shouldDeletePermanently) {
          const remaining = state.notes.filter((n) => n.id !== id);
          const nextSelected =
            state.selectedNoteId === id
              ? remaining.find((n) => Boolean(n.isTrashed) === Boolean(target.isTrashed))?.id ??
                remaining[0]?.id ??
                null
              : state.selectedNoteId;

          set({
            notes: remaining,
            selectedNoteId: nextSelected,
            lastSavedAt: timestamp,
          });
          get().addToast('Note permanently deleted', 'info');
        } else {
          const remainingActive = state.notes.filter((n) => n.id !== id && !n.isTrashed);
          const nextSelected =
            state.selectedNoteId === id ? remainingActive[0]?.id ?? null : state.selectedNoteId;

          set((s) => ({
            notes: s.notes.map((n) =>
              n.id === id
                ? { ...n, isTrashed: true, isPinned: false, trashedAt: timestamp, updatedAt: timestamp }
                : n
            ),
            selectedNoteId: nextSelected,
            lastSavedAt: timestamp,
          }));
          get().addToast('Note moved to Trash', 'info');
        }
      },

      restoreNote: (id) => {
        const timestamp = nowIso();
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, isTrashed: false, trashedAt: null, updatedAt: timestamp } : n
          ),
          lastSavedAt: timestamp,
        }));
        get().addToast('Note restored', 'success');
      },

      emptyTrash: () => {
        set((s) => {
          const remaining = s.notes.filter((n) => !n.isTrashed);
          const selectedStillExists = remaining.some((n) => n.id === s.selectedNoteId);
          return {
            notes: remaining,
            selectedNoteId: selectedStillExists ? s.selectedNoteId : remaining[0]?.id ?? null,
          };
        });
        get().addToast('Trash emptied', 'info');
      },

      duplicateNote: (id) => {
        const state = get();
        const original = state.notes.find((n) => n.id === id);
        if (!original) return null;

        const timestamp = nowIso();
        const copy: Note = {
          ...original,
          id: makeId(),
          title: `${original.title || 'Untitled Note'} (Copy)`,
          isPinned: false,
          isTrashed: false,
          trashedAt: null,
          createdAt: timestamp,
          updatedAt: timestamp,
        };

        set((s) => ({
          notes: [copy, ...s.notes],
          selectedNoteId: copy.id,
          lastSavedAt: timestamp,
        }));
        get().addToast('Note duplicated', 'success');
        return copy;
      },

      selectNote: (id) => {
        set({ selectedNoteId: id });
      },

      pinNote: (id) => {
        const target = get().notes.find((n) => n.id === id);
        if (!target) return;
        const nextPinned = !target.isPinned;
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, isPinned: nextPinned, updatedAt: nowIso() } : n
          ),
        }));
        get().addToast(nextPinned ? 'Note pinned to top' : 'Note unpinned', 'info');
      },

      toggleFavorite: (id) => {
        const target = get().notes.find((n) => n.id === id);
        if (!target) return;
        const nextFav = !target.isFavorite;
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, isFavorite: nextFav, updatedAt: nowIso() } : n
          ),
        }));
        get().addToast(nextFav ? 'Added to Favorites' : 'Removed from Favorites', 'info');
      },

      addTag: (name, color) => {
        const trimmed = name.trim();
        if (!trimmed) return null;
        const existing = get().tags.find(
          (t) => t.name.toLowerCase() === trimmed.toLowerCase()
        );
        if (existing) {
          get().addToast(`Tag "${existing.name}" already exists`, 'info');
          return existing;
        }

        const newTag: Tag = {
          id: makeId(),
          name: trimmed,
          color: color || TAG_PALETTE[get().tags.length % TAG_PALETTE.length],
        };

        set((s) => ({
          tags: [...s.tags, newTag],
        }));
        get().addToast(`Tag "${newTag.name}" created`, 'success');
        return newTag;
      },

      renameTag: (id, name, color) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((s) => ({
          tags: s.tags.map((t) =>
            t.id === id ? { ...t, name: trimmed, color: color ?? t.color } : t
          ),
        }));
        get().addToast('Tag updated', 'success');
      },

      deleteTag: (id) => {
        set((s) => ({
          tags: s.tags.filter((t) => t.id !== id),
          notes: s.notes.map((n) => ({
            ...n,
            tags: n.tags.filter((tagId) => tagId !== id),
          })),
          selectedTagId: s.selectedTagId === id ? null : s.selectedTagId,
        }));
        get().addToast('Tag deleted', 'info');
      },

      addTagToNote: (noteId, tagId) => {
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === noteId && !n.tags.includes(tagId)
              ? { ...n, tags: [...n.tags, tagId], updatedAt: nowIso() }
              : n
          ),
        }));
      },

      removeTagFromNote: (noteId, tagId) => {
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === noteId
              ? { ...n, tags: n.tags.filter((id) => id !== tagId), updatedAt: nowIso() }
              : n
          ),
        }));
      },

      searchNotes: (query) => {
        set({ searchQuery: query });
      },

      setActiveFilter: (filter) => {
        set({
          activeFilter: filter,
          activePage:
            filter === 'favorites'
              ? 'favorites'
              : filter === 'pinned'
              ? 'pinned'
              : 'notes',
        });
      },

      setActivePage: (page) => {
        set((s) => ({
          activePage: page,
          activeFilter:
            page === 'favorites'
              ? 'favorites'
              : page === 'pinned'
              ? 'pinned'
              : page === 'notes' && (s.activeFilter === 'favorites' || s.activeFilter === 'pinned')
              ? 'all'
              : s.activeFilter,
        }));
      },

      setSelectedTagId: (tagId) => {
        set((s) => ({
          selectedTagId: tagId,
          activePage: s.activePage === 'settings' ? 'notes' : s.activePage,
        }));
      },

      setSelectedCategory: (category) => {
        set((s) => ({
          selectedCategory: category,
          activePage: s.activePage === 'settings' ? 'notes' : s.activePage,
        }));
      },

      setSelectedCollection: (collection) => {
        set((s) => ({
          selectedCollection: collection,
          activePage: s.activePage === 'settings' ? 'notes' : s.activePage,
        }));
      },

      setSortOrder: (sortOrder) => {
        set({ sortOrder });
      },

      setTheme: (theme) => {
        set({ theme });
      },

      toggleTheme: () => {
        set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' }));
      },

      setEditorMode: (editorMode) => {
        set({ editorMode });
      },

      setEditorPreferences: (prefs) => {
        set((s) => ({
          editorPreferences: { ...s.editorPreferences, ...prefs },
          editorMode: prefs.defaultEditorMode ?? s.editorMode,
        }));
      },

      setAutosaveStatus: (autosaveStatus, savedAt) => {
        set((s) => ({
          autosaveStatus,
          lastSavedAt: savedAt ?? s.lastSavedAt,
        }));
      },

      setSidebarCollapsed: (sidebarCollapsed) => {
        set({ sidebarCollapsed });
      },

      importNotes: (incomingNotes, incomingTags = []) => {
        const state = get();
        const existingTagIds = new Set(state.tags.map((t) => t.id));
        const mergedTags = [...state.tags];
        incomingTags.forEach((tag) => {
          if (!existingTagIds.has(tag.id)) {
            mergedTags.push(tag);
            existingTagIds.add(tag.id);
          }
        });

        const existingNoteIds = new Set(state.notes.map((n) => n.id));
        const safeIncoming = incomingNotes.map((n) => {
          const id = existingNoteIds.has(n.id) ? makeId() : n.id;
          existingNoteIds.add(id);
          return { ...n, id };
        });

        set((s) => ({
          notes: [...safeIncoming, ...s.notes],
          tags: mergedTags,
          selectedNoteId: safeIncoming[0]?.id ?? s.selectedNoteId,
          activeFilter: 'all',
          activePage: 'notes',
        }));

        get().addToast(
          `Imported ${safeIncoming.length} ${safeIncoming.length === 1 ? 'note' : 'notes'}`,
          'success'
        );
        return safeIncoming.length;
      },

      exportNotes: (noteIds) => {
        const state = get();
        if (noteIds && noteIds.length > 0) {
          const selected = state.notes.filter((n) => noteIds.includes(n.id));
          if (selected.length > 0) {
            exportMultipleNotesAsMarkdown(selected, state.tags);
            get().addToast(`Exported ${selected.length} Markdown notes`, 'success');
          }
          return;
        }
        exportCollectionAsJson(state.notes, state.tags);
        get().addToast('Exported full backup (.json)', 'success');
      },

      clearAllData: () => {
        set({
          notes: [],
          tags: [],
          selectedNoteId: null,
          selectedTagId: null,
          selectedCategory: null,
          selectedCollection: null,
          searchQuery: '',
          activeFilter: 'all',
          activePage: 'notes',
          autosaveStatus: 'saved',
          lastSavedAt: nowIso(),
        });
        get().addToast('All local data cleared', 'info');
      },

      addToast: (message, type = 'info') => {
        const id = makeId();
        set((s) => ({
          toasts: [...s.toasts.slice(-3), { id, message, type }],
        }));
        setTimeout(() => {
          get().dismissToast(id);
        }, 3200);
      },

      dismissToast: (id) => {
        set((s) => ({
          toasts: s.toasts.filter((t) => t.id !== id),
        }));
      },
    }),
    {
      name: 'sapphireiq-notes-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        notes: state.notes,
        tags: state.tags,
        selectedNoteId: state.selectedNoteId,
        theme: state.theme,
        editorMode: state.editorMode,
        editorPreferences: state.editorPreferences,
        sortOrder: state.sortOrder,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);
