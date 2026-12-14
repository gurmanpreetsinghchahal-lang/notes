import {
  ArrowLeft,
  Download,
  Keyboard,
  Moon,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useNoteStore } from '../store/noteStore';
import type { EditorMode } from '../types/note';

interface SettingsPageProps {
  onOpenImportModal: () => void;
}

const SHORTCUTS = [
  { keys: 'Ctrl / Cmd + B', action: 'Bold selected text' },
  { keys: 'Ctrl / Cmd + I', action: 'Italicize selected text' },
  { keys: 'Ctrl / Cmd + U', action: 'Underline selected text' },
  { keys: 'Ctrl / Cmd + K', action: 'Insert Markdown link' },
  { keys: 'Ctrl / Cmd + S', action: 'Save note immediately' },
  { keys: 'Ctrl / Cmd + Z', action: 'Undo editor change' },
  { keys: 'Ctrl / Cmd + Shift + Z', action: 'Redo editor change' },
];

export function SettingsPage({ onOpenImportModal }: SettingsPageProps) {
  const theme = useNoteStore((s) => s.theme);
  const notes = useNoteStore((s) => s.notes);
  const tags = useNoteStore((s) => s.tags);
  const editorPreferences = useNoteStore((s) => s.editorPreferences);

  const setTheme = useNoteStore((s) => s.setTheme);
  const setEditorPreferences = useNoteStore((s) => s.setEditorPreferences);
  const exportNotes = useNoteStore((s) => s.exportNotes);
  const clearAllData = useNoteStore((s) => s.clearAllData);
  const setActivePage = useNoteStore((s) => s.setActivePage);

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  return (
    <main className="flex-1 overflow-y-auto bg-[var(--bg-app)] p-5 sm:p-8 lg:p-10">
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Workspace Settings
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Customize appearance, writing preferences, keyboard shortcuts, and local backups.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('notes')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Notes</span>
          </button>
        </div>

        {/* Appearance */}
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Theme Preference
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Switch between crisp Light mode and low-glare Dark mode.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex items-center justify-between rounded-xl border p-4 text-left transition-colors ${
                theme === 'light'
                  ? 'border-[var(--accent-primary)] bg-indigo-500/5'
                  : 'border-[var(--border-subtle)] hover:bg-[var(--bg-secondary)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Sun className="h-4.5 w-4.5 text-amber-500" />
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Light Mode</p>
                  <p className="text-xs text-[var(--text-secondary)]">Clean slate & white paper</p>
                </div>
              </div>
              {theme === 'light' && (
                <span className="text-xs font-semibold text-[#4F46E5]">Active</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex items-center justify-between rounded-xl border p-4 text-left transition-colors ${
                theme === 'dark'
                  ? 'border-[var(--accent-primary)] bg-indigo-500/10'
                  : 'border-[var(--border-subtle)] hover:bg-[var(--bg-secondary)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Moon className="h-4.5 w-4.5 text-[#818CF8]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Dark Mode</p>
                  <p className="text-xs text-[var(--text-secondary)]">Deep midnight slate</p>
                </div>
              </div>
              {theme === 'dark' && (
                <span className="text-xs font-semibold text-[#818CF8]">Active</span>
              )}
            </button>
          </div>
        </section>

        {/* Editor Preferences */}
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Editor Preferences
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Configure typography, default layout, and automatic saving behavior.
          </p>

          <div className="mt-5 divide-y divide-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Default Editor View
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Choose whether notes open in Editor, Split, or Preview mode.
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-secondary)] p-1">
                {(['editor', 'split', 'preview'] as EditorMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setEditorPreferences({ defaultEditorMode: mode })}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                      editorPreferences.defaultEditorMode === mode
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Monospaced Markdown Font
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Use JetBrains Mono inside the writing textarea for aligned syntax.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={editorPreferences.useMonospace}
                onClick={() =>
                  setEditorPreferences({ useMonospace: !editorPreferences.useMonospace })
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  editorPreferences.useMonospace
                    ? 'bg-[#4F46E5] dark:bg-[#818CF8]'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white transition-transform ${
                    editorPreferences.useMonospace ? 'translate-x-5.5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Editor Font Size
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Adjust comfortable text sizing for long writing sessions.
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-secondary)] p-1">
                {(
                  [
                    { id: 'sm', label: 'Compact' },
                    { id: 'base', label: 'Standard' },
                    { id: 'lg', label: 'Large' },
                  ] as const
                ).map((size) => (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => setEditorPreferences({ fontSize: size.id })}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      editorPreferences.fontSize === size.id
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {size.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Spell Check
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Enable browser spell-checking while drafting notes.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={editorPreferences.spellCheck}
                onClick={() =>
                  setEditorPreferences({ spellCheck: !editorPreferences.spellCheck })
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  editorPreferences.spellCheck
                    ? 'bg-[#4F46E5] dark:bg-[#818CF8]'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white transition-transform ${
                    editorPreferences.spellCheck ? 'translate-x-5.5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3.5">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Automatic Saving
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Changes persist automatically to browser localStorage after pausing typing.
                </p>
              </div>
              <span className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                {editorPreferences.autosaveDelayMs} ms debounce · {notes.length} notes · {tags.length} tags
              </span>
            </div>
          </div>
        </section>

        {/* Keyboard Shortcuts */}
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center gap-2">
            <Keyboard className="h-4.5 w-4.5 text-[var(--accent-primary)]" />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Keyboard Shortcuts
            </h2>
          </div>
          <div className="mt-4 divide-y divide-[var(--border-subtle)]">
            {SHORTCUTS.map((item) => (
              <div
                key={item.keys}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <span className="text-[var(--text-secondary)]">{item.action}</span>
                <kbd className="font-mono-code rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]">
                  {item.keys}
                </kbd>
              </div>
            ))}
          </div>
        </section>

        {/* Backup & Data Management */}
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Backup & Local Data
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Export your entire SapphireIQ Notes workspace as JSON, restore from a backup, or reset local storage.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => exportNotes()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4338CA] dark:bg-[#818CF8] dark:text-slate-950 whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              <span>Export All Notes (.json)</span>
            </button>

            <button
              type="button"
              onClick={onOpenImportModal}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)] whitespace-nowrap"
            >
              <Upload className="h-4 w-4" />
              <span>Import Backup</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="ml-auto inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400 whitespace-nowrap"
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear Local Data</span>
            </button>
          </div>
        </section>
      </div>

      <ConfirmDialog
        isOpen={confirmClearOpen}
        title="Clear all local data?"
        description="This will permanently delete all notes, tags, and collections stored in your browser. Export a JSON backup first if you want to keep a copy."
        confirmLabel="Clear Everything"
        onConfirm={() => {
          setConfirmClearOpen(false);
          clearAllData();
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </main>
  );
}
