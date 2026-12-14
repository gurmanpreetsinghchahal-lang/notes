import type { Note, NavFilter, SortOrder, Tag } from '../types/note';

export interface FilterNotesOptions {
  notes: Note[];
  tags: Tag[];
  activeFilter: NavFilter;
  searchQuery: string;
  selectedTagId: string | null;
  selectedCategory: string | null;
  selectedCollection: string | null;
  sortOrder: SortOrder;
}

export function filterAndSortNotes({
  notes,
  tags,
  activeFilter,
  searchQuery,
  selectedTagId,
  selectedCategory,
  selectedCollection,
  sortOrder,
}: FilterNotesOptions): Note[] {
  const query = searchQuery.trim().toLowerCase();
  const tagMap = new Map(tags.map((t) => [t.id, t]));

  const filtered = notes.filter((note) => {
    const isTrashed = Boolean(note.isTrashed);

    if (activeFilter === 'trash') {
      if (!isTrashed) return false;
    } else {
      if (isTrashed) return false;
    }

    if (activeFilter === 'favorites' && !note.isFavorite) {
      return false;
    }

    if (activeFilter === 'pinned' && !note.isPinned) {
      return false;
    }

    if (activeFilter === 'recent') {
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const updated = new Date(note.updatedAt).getTime();
      if (Number.isFinite(updated) && updated < sevenDaysAgo) {
        return false;
      }
    }

    if (selectedTagId && !note.tags.includes(selectedTagId)) {
      return false;
    }

    if (selectedCategory && note.category !== selectedCategory) {
      return false;
    }

    if (selectedCollection && note.collection !== selectedCollection) {
      return false;
    }

    if (query) {
      const titleMatch = note.title.toLowerCase().includes(query);
      const contentMatch = note.content.toLowerCase().includes(query);
      const tagMatch = note.tags.some((tagId) => {
        const tag = tagMap.get(tagId);
        return tag ? tag.name.toLowerCase().includes(query) : false;
      });
      if (!titleMatch && !contentMatch && !tagMatch) {
        return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    // Pinned notes always appear before unpinned notes (except inside Trash)
    if (activeFilter !== 'trash' && a.isPinned !== b.isPinned) {
      return a.isPinned ? -1 : 1;
    }

    if (sortOrder === 'title') {
      return (a.title || 'Untitled').localeCompare(b.title || 'Untitled');
    }

    const timeA = new Date(a.updatedAt).getTime() || 0;
    const timeB = new Date(b.updatedAt).getTime() || 0;

    if (sortOrder === 'oldest') {
      return timeA - timeB;
    }

    // newest
    return timeB - timeA;
  });
}

export interface TextSegment {
  text: string;
  highlighted: boolean;
}

export function splitHighlightSegments(text: string, query: string): TextSegment[] {
  const trimmed = query.trim();
  if (!trimmed || !text) {
    return [{ text, highlighted: false }];
  }

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);

  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      highlighted: part.toLowerCase() === trimmed.toLowerCase(),
    }));
}
