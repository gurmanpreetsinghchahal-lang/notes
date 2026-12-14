import { describe, expect, it } from 'vitest';
import type { Note, Tag } from '../types/note';
import { filterAndSortNotes, splitHighlightSegments } from '../utils/search';

const tags: Tag[] = [
  { id: 't1', name: 'Architecture', color: '#4F46E5' },
  { id: 't2', name: 'Design', color: '#0D9488' },
];

const sampleNotes: Note[] = [
  {
    id: 'n1',
    title: 'Alpha Notes',
    content: 'System design overview',
    tags: ['t1'],
    isPinned: false,
    isFavorite: true,
    createdAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-10T10:00:00Z',
  },
  {
    id: 'n2',
    title: 'Beta Spec',
    content: 'Typography tokens and color palette',
    tags: ['t2'],
    isPinned: true,
    isFavorite: false,
    createdAt: '2026-12-02T10:00:00Z',
    updatedAt: '2026-12-08T10:00:00Z',
  },
  {
    id: 'n3',
    title: 'Archived Draft',
    content: 'Old content',
    tags: [],
    isPinned: false,
    isFavorite: false,
    isTrashed: true,
    createdAt: '2026-11-01T10:00:00Z',
    updatedAt: '2026-11-05T10:00:00Z',
  },
];

describe('search and filtering utilities', () => {
  it('places pinned notes before unpinned notes and excludes trash by default', () => {
    const result = filterAndSortNotes({
      notes: sampleNotes,
      tags,
      activeFilter: 'all',
      searchQuery: '',
      selectedTagId: null,
      selectedCategory: null,
      selectedCollection: null,
      sortOrder: 'newest',
    });

    expect(result.map((n) => n.id)).toEqual(['n2', 'n1']);
  });

  it('filters case-insensitively across title, content, and tag names', () => {
    const byTag = filterAndSortNotes({
      notes: sampleNotes,
      tags,
      activeFilter: 'all',
      searchQuery: 'architecture',
      selectedTagId: null,
      selectedCategory: null,
      selectedCollection: null,
      sortOrder: 'newest',
    });
    expect(byTag.map((n) => n.id)).toEqual(['n1']);

    const byContent = filterAndSortNotes({
      notes: sampleNotes,
      tags,
      activeFilter: 'all',
      searchQuery: 'TYPOGRAPHY',
      selectedTagId: null,
      selectedCategory: null,
      selectedCollection: null,
      sortOrder: 'newest',
    });
    expect(byContent.map((n) => n.id)).toEqual(['n2']);
  });

  it('combines tag filtering and favorite filtering', () => {
    const result = filterAndSortNotes({
      notes: sampleNotes,
      tags,
      activeFilter: 'favorites',
      searchQuery: '',
      selectedTagId: 't1',
      selectedCategory: null,
      selectedCollection: null,
      sortOrder: 'newest',
    });
    expect(result.map((n) => n.id)).toEqual(['n1']);
  });

  it('splits highlight segments cleanly for search results', () => {
    const segments = splitHighlightSegments('SapphireIQ Notes Workspace', 'notes');
    expect(segments).toEqual([
      { text: 'SapphireIQ ', highlighted: false },
      { text: 'Notes', highlighted: true },
      { text: ' Workspace', highlighted: false },
    ]);
  });
});
