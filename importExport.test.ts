import { describe, expect, it } from 'vitest';
import {
  formatNoteAsMarkdown,
  parseJsonImport,
  parseMarkdownImport,
} from '../utils/importExport';
import type { Note, Tag } from '../types/note';

describe('importExport utilities', () => {
  it('formats a note with YAML frontmatter and tags as Markdown', () => {
    const note: Note = {
      id: '1',
      title: 'Release Checklist',
      content: 'Verify all tests pass.',
      tags: ['t1'],
      isPinned: false,
      isFavorite: false,
      createdAt: '2026-12-10T10:00:00Z',
      updatedAt: '2026-12-10T12:00:00Z',
    };
    const tags: Tag[] = [{ id: 't1', name: 'Release', color: '#4F46E5' }];

    const md = formatNoteAsMarkdown(note, tags);
    expect(md).toContain('title: "Release Checklist"');
    expect(md).toContain('tags: ["Release"]');
    expect(md).toContain('# Release Checklist');
    expect(md).toContain('Verify all tests pass.');
  });

  it('rejects malformed JSON and prevents duplicate ID collisions', () => {
    const badJson = parseJsonImport('{not valid json', new Set());
    expect(badJson.success).toBe(false);
    expect(badJson.errors.length).toBeGreaterThan(0);

    const missingFields = parseJsonImport(JSON.stringify([{ foo: 'bar' }]), new Set());
    expect(missingFields.success).toBe(false);

    const validBundle = JSON.stringify({
      app: 'SapphireIQ Notes',
      version: 1,
      notes: [
        {
          id: 'existing-id',
          title: 'Restored Note',
          content: 'Restored content',
          tags: [],
          isPinned: true,
          isFavorite: false,
          createdAt: '2026-12-10T10:00:00Z',
          updatedAt: '2026-12-10T10:00:00Z',
        },
      ],
      tags: [{ id: 'tag-1', name: 'Restored', color: '#4F46E5' }],
    });

    const parsed = parseJsonImport(validBundle, new Set(['existing-id']));
    expect(parsed.success).toBe(true);
    expect(parsed.notes).toHaveLength(1);
    expect(parsed.notes[0].id).not.toBe('existing-id');
    expect(parsed.tags).toHaveLength(1);
  });

  it('parses Markdown files with optional frontmatter', () => {
    const md = `---\ntitle: "Imported Doc"\n---\n\n# Imported Doc\n\nBody text`;
    const result = parseMarkdownImport('draft.md', md);
    expect(result.success).toBe(true);
    expect(result.notes[0].title).toBe('Imported Doc');
    expect(result.notes[0].content).toContain('Body text');
  });
});
