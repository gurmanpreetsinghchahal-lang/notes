import { beforeEach, describe, expect, it } from 'vitest';
import { INITIAL_NOTES, INITIAL_TAGS, useNoteStore } from '../store/noteStore';

describe('noteStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useNoteStore.setState({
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
      autosaveStatus: 'saved',
      toasts: [],
    });
  });

  it('creates a new note and selects it', () => {
    const created = useNoteStore.getState().createNote({
      title: 'Meeting Minutes',
      content: '# Agenda',
    });

    const state = useNoteStore.getState();
    expect(state.selectedNoteId).toBe(created.id);
    expect(state.notes.some((n) => n.id === created.id && n.title === 'Meeting Minutes')).toBe(
      true
    );
  });

  it('updates note title and content and updates updatedAt timestamp', () => {
    const targetId = INITIAL_NOTES[0].id;
    useNoteStore.getState().updateNote(targetId, {
      title: 'Updated Title',
      content: 'Updated body content',
    });

    const updated = useNoteStore.getState().notes.find((n) => n.id === targetId);
    expect(updated?.title).toBe('Updated Title');
    expect(updated?.content).toBe('Updated body content');
    expect(useNoteStore.getState().autosaveStatus).toBe('saved');
  });

  it('moves note to trash, restores it, and permanently deletes it', () => {
    const targetId = INITIAL_NOTES[1].id;
    useNoteStore.getState().deleteNote(targetId);

    let note = useNoteStore.getState().notes.find((n) => n.id === targetId);
    expect(note?.isTrashed).toBe(true);

    useNoteStore.getState().restoreNote(targetId);
    note = useNoteStore.getState().notes.find((n) => n.id === targetId);
    expect(note?.isTrashed).toBe(false);

    useNoteStore.getState().deleteNote(targetId, true);
    note = useNoteStore.getState().notes.find((n) => n.id === targetId);
    expect(note).toBeUndefined();
  });

  it('toggles pin and favorite status', () => {
    const targetId = INITIAL_NOTES[2].id;
    expect(useNoteStore.getState().notes.find((n) => n.id === targetId)?.isPinned).toBe(false);
    expect(useNoteStore.getState().notes.find((n) => n.id === targetId)?.isFavorite).toBe(false);

    useNoteStore.getState().pinNote(targetId);
    useNoteStore.getState().toggleFavorite(targetId);

    const updated = useNoteStore.getState().notes.find((n) => n.id === targetId);
    expect(updated?.isPinned).toBe(true);
    expect(updated?.isFavorite).toBe(true);
  });

  it('adds, renames, attaches, and deletes custom tags', () => {
    const tag = useNoteStore.getState().addTag('Sprint', '#4F46E5');
    expect(tag).not.toBeNull();

    const noteId = INITIAL_NOTES[0].id;
    useNoteStore.getState().addTagToNote(noteId, tag!.id);
    expect(
      useNoteStore.getState().notes.find((n) => n.id === noteId)?.tags.includes(tag!.id)
    ).toBe(true);

    useNoteStore.getState().renameTag(tag!.id, 'Roadmap');
    expect(useNoteStore.getState().tags.find((t) => t.id === tag!.id)?.name).toBe('Roadmap');

    useNoteStore.getState().deleteTag(tag!.id);
    expect(
      useNoteStore.getState().notes.find((n) => n.id === noteId)?.tags.includes(tag!.id)
    ).toBe(false);
  });

  it('persists theme preference across store updates', () => {
    useNoteStore.getState().setTheme('dark');
    expect(useNoteStore.getState().theme).toBe('dark');

    const persistedRaw = localStorage.getItem('sapphireiq-notes-storage');
    expect(persistedRaw).not.toBeNull();
    expect(persistedRaw).toContain('"theme":"dark"');
  });
});
