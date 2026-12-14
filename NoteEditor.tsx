import { FolderOpen, Layers, Plus, RotateCcw, Tag as TagIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useNoteStore } from '../store/noteStore';
import {
  applyInlineFormat,
  applyLinePrefix,
  insertCodeBlock,
  insertDivider,
  insertLink,
  insertTable,
} from '../utils/formatting';
import { exportNoteAsJson, exportNoteAsMarkdown } from '../utils/importExport';
import { getNoteStats } from '../utils/markdown';
import { ConfirmDialog } from './ConfirmDialog';
import { EditorHeader } from './EditorHeader';
import { MarkdownPreview } from './MarkdownPreview';
import { MarkdownToolbar, type ToolbarCommand } from './MarkdownToolbar';
import { TagBadge } from './TagBadge';

interface NoteEditorProps {
  onBackToList?: () => void;
}

const CATEGORIES = ['Workspace', 'Engineering', 'Design', 'Product', 'Personal', 'Research'];
const COLLECTIONS = ['Getting Started', 'Core Docs', 'Journal', 'Reference'];

export function NoteEditor({ onBackToList }: NoteEditorProps) {
  const notes = useNoteStore((s) => s.notes);
  const tags = useNoteStore((s) => s.tags);
  const selectedNoteId = useNoteStore((s) => s.selectedNoteId);
  const editorMode = useNoteStore((s) => s.editorMode);
  const editorPreferences = useNoteStore((s) => s.editorPreferences);
  const autosaveStatus = useNoteStore((s) => s.autosaveStatus);
  const lastSavedAt = useNoteStore((s) => s.lastSavedAt);

  const updateNote = useNoteStore((s) => s.updateNote);
  const deleteNote = useNoteStore((s) => s.deleteNote);
  const restoreNote = useNoteStore((s) => s.restoreNote);
  const duplicateNote = useNoteStore((s) => s.duplicateNote);
  const pinNote = useNoteStore((s) => s.pinNote);
  const toggleFavorite = useNoteStore((s) => s.toggleFavorite);
  const setEditorMode = useNoteStore((s) => s.setEditorMode);
  const setAutosaveStatus = useNoteStore((s) => s.setAutosaveStatus);
  const addTag = useNoteStore((s) => s.addTag);
  const addTagToNote = useNoteStore((s) => s.addTagToNote);
  const removeTagFromNote = useNoteStore((s) => s.removeTagFromNote);
  const createNote = useNoteStore((s) => s.createNote);
  const addToast = useNoteStore((s) => s.addToast);

  const note = useMemo(
    () => notes.find((n) => n.id === selectedNoteId) ?? null,
    [notes, selectedNoteId]
  );

  const [titleDraft, setTitleDraft] = useState(note?.title ?? '');
  const [contentDraft, setContentDraft] = useState(note?.content ?? '');
  const [isEditorFocused, setIsEditorFocused] = useState(false);
  const [showLinkPopover, setShowLinkPopover] = useState(false);
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [confirmPermanentDelete, setConfirmPermanentDelete] = useState(false);

  // Undo / redo history stacks for the active note
  const [history, setHistory] = useState<string[]>([note?.content ?? '']);
  const [historyIndex, setHistoryIndex] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const activeNoteIdRef = useRef<string | null>(note?.id ?? null);
  const latestDraftRef = useRef({ title: titleDraft, content: contentDraft });

  // Sync draft when switching notes
  useEffect(() => {
    const prevId = activeNoteIdRef.current;
    if (prevId && prevId !== note?.id) {
      const prevNote = useNoteStore.getState().notes.find((n) => n.id === prevId);
      const { title, content } = latestDraftRef.current;
      if (prevNote && (prevNote.title !== title || prevNote.content !== content)) {
        useNoteStore.getState().updateNote(prevId, {
          title: title.trim() || 'Untitled Note',
          content,
        });
      }
    }

    activeNoteIdRef.current = note?.id ?? null;
    if (note) {
      setTitleDraft(note.title);
      setContentDraft(note.content);
      setHistory([note.content]);
      setHistoryIndex(0);
      setAutosaveStatus('saved');
    } else {
      setTitleDraft('');
      setContentDraft('');
      setHistory(['']);
      setHistoryIndex(0);
    }
    setShowLinkPopover(false);
    setShowTagDropdown(false);
  }, [note?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    latestDraftRef.current = { title: titleDraft, content: contentDraft };
  }, [titleDraft, contentDraft]);

  const debouncedDraft = useDebounce(
    useMemo(() => ({ title: titleDraft, content: contentDraft }), [titleDraft, contentDraft]),
    editorPreferences.autosaveDelayMs
  );

  // Mark saving immediately when user diverges from saved note
  useEffect(() => {
    if (!note || note.isTrashed) return;
    if (titleDraft !== note.title || contentDraft !== note.content) {
      if (autosaveStatus !== 'saving') {
        setAutosaveStatus('saving');
      }
    }
  }, [titleDraft, contentDraft, note, autosaveStatus, setAutosaveStatus]);

  // Perform debounced autosave
  useEffect(() => {
    if (!note || note.isTrashed) return;
    const nextTitle = debouncedDraft.title.trim() || 'Untitled Note';
    const hasChanged =
      nextTitle !== (note.title || 'Untitled Note') ||
      debouncedDraft.content !== note.content;

    if (hasChanged) {
      updateNote(note.id, {
        title: nextTitle,
        content: debouncedDraft.content,
      });
    } else if (autosaveStatus === 'saving') {
      setAutosaveStatus('saved');
    }
  }, [debouncedDraft]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveImmediately = useCallback(() => {
    if (!note || note.isTrashed) return;
    updateNote(note.id, {
      title: titleDraft.trim() || 'Untitled Note',
      content: contentDraft,
    });
    addToast('Note saved', 'success');
  }, [note, titleDraft, contentDraft, updateNote, addToast]);

  const pushHistory = useCallback(
    (nextContent: string) => {
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        if (sliced[sliced.length - 1] === nextContent) return sliced;
        const next = [...sliced, nextContent].slice(-100);
        setHistoryIndex(next.length - 1);
        return next;
      });
    },
    [historyIndex]
  );

  const handleContentChange = (nextContent: string) => {
    setContentDraft(nextContent);
    pushHistory(nextContent);
  };

  const handleUndo = useCallback(() => {
    if (historyIndex <= 0) return;
    const prevIdx = historyIndex - 1;
    setHistoryIndex(prevIdx);
    setContentDraft(history[prevIdx]);
  }, [history, historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    setContentDraft(history[nextIdx]);
  }, [history, historyIndex]);

  const applySelectionTransform = useCallback(
    (
      transform: (
        value: string,
        start: number,
        end: number
      ) => { nextValue: string; nextSelectionStart: number; nextSelectionEnd: number }
    ) => {
      const textarea = textareaRef.current;
      const start = textarea?.selectionStart ?? contentDraft.length;
      const end = textarea?.selectionEnd ?? contentDraft.length;

      const result = transform(contentDraft, start, end);
      setContentDraft(result.nextValue);
      pushHistory(result.nextValue);

      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          textareaRef.current.setSelectionRange(
            result.nextSelectionStart,
            result.nextSelectionEnd
          );
        }
      });
    },
    [contentDraft, pushHistory]
  );

  const handleToolbarCommand = useCallback(
    (command: ToolbarCommand) => {
      if (!note || note.isTrashed) return;
      switch (command) {
        case 'undo':
          handleUndo();
          break;
        case 'redo':
          handleRedo();
          break;
        case 'bold':
          applySelectionTransform((v, s, e) => applyInlineFormat(v, s, e, '**', '**', 'bold text'));
          break;
        case 'italic':
          applySelectionTransform((v, s, e) => applyInlineFormat(v, s, e, '*', '*', 'italic text'));
          break;
        case 'underline':
          applySelectionTransform((v, s, e) =>
            applyInlineFormat(v, s, e, '<u>', '</u>', 'underlined text')
          );
          break;
        case 'strikethrough':
          applySelectionTransform((v, s, e) =>
            applyInlineFormat(v, s, e, '~~', '~~', 'strikethrough text')
          );
          break;
        case 'inlineCode':
          applySelectionTransform((v, s, e) => applyInlineFormat(v, s, e, '`', '`', 'code'));
          break;
        case 'h1':
          applySelectionTransform((v, s, e) => applyLinePrefix(v, s, e, '# '));
          break;
        case 'h2':
          applySelectionTransform((v, s, e) => applyLinePrefix(v, s, e, '## '));
          break;
        case 'h3':
          applySelectionTransform((v, s, e) => applyLinePrefix(v, s, e, '### '));
          break;
        case 'bulletList':
          applySelectionTransform((v, s, e) => applyLinePrefix(v, s, e, '- '));
          break;
        case 'orderedList':
          applySelectionTransform((v, s, e) => applyLinePrefix(v, s, e, '1. '));
          break;
        case 'blockquote':
          applySelectionTransform((v, s, e) => applyLinePrefix(v, s, e, '> '));
          break;
        case 'codeBlock':
          applySelectionTransform(insertCodeBlock);
          break;
        case 'table':
          applySelectionTransform(insertTable);
          break;
        case 'divider':
          applySelectionTransform(insertDivider);
          break;
      }
    },
    [note, handleUndo, handleRedo, applySelectionTransform]
  );

  const handleInsertLink = useCallback(
    (url: string, label?: string) => {
      applySelectionTransform((v, s, e) => insertLink(v, s, e, url, label));
    },
    [applySelectionTransform]
  );

  useKeyboardShortcuts(
    {
      onBold: () => handleToolbarCommand('bold'),
      onItalic: () => handleToolbarCommand('italic'),
      onUnderline: () => handleToolbarCommand('underline'),
      onUndo: handleUndo,
      onRedo: handleRedo,
      onLink: () => setShowLinkPopover((prev) => !prev),
      onSave: saveImmediately,
    },
    isEditorFocused
  );

  if (!note) {
    return (
      <section className="flex h-full flex-1 flex-col items-center justify-center bg-[var(--bg-app)] p-8 text-center">
        <div className="max-w-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--accent-primary)]">
            <Plus className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Select or create a note
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            Choose an existing note from the list or start a fresh Markdown document.
          </p>
          <button
            type="button"
            onClick={() => createNote()}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4338CA] dark:bg-[#818CF8] dark:text-slate-950"
          >
            <Plus className="h-4 w-4" />
            <span>New Note</span>
          </button>
        </div>
      </section>
    );
  }

  const noteTags = note.tags
    .map((id) => tags.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const availableTags = tags.filter((t) => !note.tags.includes(t.id));
  const stats = getNoteStats(contentDraft);

  const fontSizeClass =
    editorPreferences.fontSize === 'sm'
      ? 'text-[14px]'
      : editorPreferences.fontSize === 'lg'
        ? 'text-[17px]'
        : 'text-[15.5px]';

  const handleAddInlineTag = (e: React.FormEvent) => {
    e.preventDefault();
    const created = addTag(newTagInput);
    if (created) {
      addTagToNote(note.id, created.id);
      setNewTagInput('');
      setShowTagDropdown(false);
    }
  };

  return (
    <section className="flex h-full min-w-0 flex-1 flex-col bg-[var(--bg-surface)]">
      <EditorHeader
        note={note}
        title={titleDraft}
        onTitleChange={setTitleDraft}
        autosaveStatus={autosaveStatus}
        lastSavedAt={lastSavedAt}
        editorMode={editorMode}
        onEditorModeChange={setEditorMode}
        onTogglePin={() => pinNote(note.id)}
        onToggleFavorite={() => toggleFavorite(note.id)}
        onDuplicate={() => duplicateNote(note.id)}
        onExportMarkdown={() => {
          exportNoteAsMarkdown({ ...note, title: titleDraft, content: contentDraft }, tags);
          addToast('Exported Markdown file', 'success');
        }}
        onExportJson={() => {
          exportNoteAsJson({ ...note, title: titleDraft, content: contentDraft });
          addToast('Exported JSON file', 'success');
        }}
        onDelete={() => {
          if (note.isTrashed) {
            setConfirmPermanentDelete(true);
          } else {
            deleteNote(note.id);
          }
        }}
        onRestore={() => restoreNote(note.id)}
        onBackToList={onBackToList}
      />

      {note.isTrashed && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-amber-500/10 px-5 py-2 text-xs text-amber-800 dark:text-amber-200">
          <span>This note is in the Trash. Restore it to resume editing.</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => restoreNote(note.id)}
              className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-surface)] px-2.5 py-1 font-medium text-[var(--text-primary)] shadow-xs hover:bg-[var(--bg-secondary)]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Restore</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmPermanentDelete(true)}
              className="rounded-md bg-red-600 px-2.5 py-1 font-medium text-white hover:bg-red-700"
            >
              Delete Forever
            </button>
          </div>
        </div>
      )}

      {/* Note Organization Strip: Tags, Category, Collection */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--border-subtle)] bg-[var(--bg-app)]/50 px-4 py-2 sm:px-6">
        <div className="relative flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)]">
            <TagIcon className="h-3.5 w-3.5" />
          </span>
          {noteTags.map((tag) => (
            <TagBadge
              key={tag.id}
              tag={tag}
              onRemove={note.isTrashed ? undefined : () => removeTagFromNote(note.id, tag.id)}
            />
          ))}
          {!note.isTrashed && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowTagDropdown((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
              >
                <Plus className="h-3 w-3" />
                <span>Add tag</span>
              </button>

              {showTagDropdown && (
                <div className="absolute left-0 z-30 mt-1.5 w-56 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-xl">
                  <form onSubmit={handleAddInlineTag} className="mb-2 flex gap-1.5">
                    <input
                      type="text"
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      placeholder="New tag name..."
                      className="h-7 min-w-0 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-7 rounded-md bg-[#4F46E5] px-2.5 text-xs font-medium text-white dark:bg-[#818CF8] dark:text-slate-950"
                    >
                      Add
                    </button>
                  </form>
                  {availableTags.length > 0 ? (
                    <div className="max-h-40 space-y-0.5 overflow-y-auto">
                      {availableTags.map((tag) => (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => {
                            addTagToNote(note.id, tag.id);
                            setShowTagDropdown(false);
                          }}
                          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                        >
                          <span
                            className="h-2 w-2 rounded-[2px] shrink-0"
                            style={{ backgroundColor: tag.color }}
                          />
                          <span className="truncate">{tag.name}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="px-1 py-1 text-xs text-[var(--text-secondary)]">
                      All existing tags applied.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="ml-auto flex items-center gap-3 text-xs text-[var(--text-secondary)]">
          <label className="flex items-center gap-1.5">
            <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <select
              value={note.category || ''}
              disabled={Boolean(note.isTrashed)}
              onChange={(e) =>
                updateNote(note.id, { category: e.target.value || undefined })
              }
              aria-label="Note category"
              className="rounded bg-transparent py-0.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus:outline-none"
            >
              <option value="">No category</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label className="hidden items-center gap-1.5 sm:flex">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <select
              value={note.collection || ''}
              disabled={Boolean(note.isTrashed)}
              onChange={(e) =>
                updateNote(note.id, { collection: e.target.value || undefined })
              }
              aria-label="Note collection"
              className="rounded bg-transparent py-0.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus:outline-none"
            >
              <option value="">No collection</option>
              {COLLECTIONS.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Formatting Toolbar */}
      {editorMode !== 'preview' && (
        <MarkdownToolbar
          onCommand={handleToolbarCommand}
          onInsertLink={handleInsertLink}
          canUndo={historyIndex > 0}
          canRedo={historyIndex < history.length - 1}
          disabled={Boolean(note.isTrashed)}
          showLinkPopover={showLinkPopover}
          onToggleLinkPopover={setShowLinkPopover}
        />
      )}

      {/* Split / Editor / Preview Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {editorMode !== 'preview' && (
          <div
            className={`flex min-h-0 flex-1 flex-col ${
              editorMode === 'split'
                ? 'border-r border-[var(--border-subtle)] md:w-1/2'
                : 'w-full'
            }`}
          >
            <textarea
              ref={textareaRef}
              value={contentDraft}
              onChange={(e) => handleContentChange(e.target.value)}
              onFocus={() => setIsEditorFocused(true)}
              onBlur={() => setIsEditorFocused(false)}
              disabled={Boolean(note.isTrashed)}
              spellCheck={editorPreferences.spellCheck}
              placeholder="Start writing in Markdown..."
              aria-label="Markdown editor"
              className={`h-full w-full flex-1 resize-none bg-transparent px-5 py-5 leading-[1.75] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:outline-none disabled:opacity-65 sm:px-8 sm:py-6 ${fontSizeClass} ${
                editorPreferences.useMonospace ? 'font-mono-code' : ''
              }`}
            />
          </div>
        )}

        {(editorMode === 'preview' || editorMode === 'split') && (
          <div
            className={`min-h-0 flex-1 overflow-y-auto bg-[var(--bg-app)]/35 px-5 py-5 sm:px-8 sm:py-6 ${
              editorMode === 'split' ? 'hidden md:block md:w-1/2' : 'w-full'
            }`}
          >
            <div className="mx-auto max-w-[72ch]">
              <MarkdownPreview content={contentDraft} />
            </div>
          </div>
        )}
      </div>

      {/* Quiet Writing Metadata Footer */}
      <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs text-[var(--text-secondary)] tabular-nums sm:px-6">
        <div className="flex items-center gap-3">
          <span>{stats.words} words</span>
          <span aria-hidden="true">·</span>
          <span>{stats.characters} characters</span>
          <span aria-hidden="true">·</span>
          <span>{stats.readingTimeMinutes} min read</span>
        </div>
        <span className="hidden sm:inline">Markdown · GFM Enabled</span>
      </div>

      <ConfirmDialog
        isOpen={confirmPermanentDelete}
        title="Delete note permanently?"
        description="This action cannot be undone. The note will be removed from your local workspace."
        confirmLabel="Delete Forever"
        onConfirm={() => {
          setConfirmPermanentDelete(false);
          deleteNote(note.id, true);
        }}
        onCancel={() => setConfirmPermanentDelete(false)}
      />
    </section>
  );
}
