import { AlertCircle, CheckCircle2, FileUp, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useNoteStore } from '../store/noteStore';
import { parseJsonImport, parseMarkdownImport } from '../utils/importExport';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ImportModal({ isOpen, onClose }: ImportModalProps) {
  const notes = useNoteStore((s) => s.notes);
  const importNotes = useNoteStore((s) => s.importNotes);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    message: string;
    details?: string[];
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  if (!isOpen) return null;

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const existingIds = new Set(notes.map((n) => n.id));
    const collectedNotes = [];
    const collectedTags = [];
    const errors: string[] = [];

    for (const file of Array.from(fileList)) {
      const lower = file.name.toLowerCase();
      try {
        const text = await file.text();
        if (lower.endsWith('.json')) {
          const result = parseJsonImport(text, existingIds);
          if (result.success) {
            result.notes.forEach((n) => existingIds.add(n.id));
            collectedNotes.push(...result.notes);
            collectedTags.push(...result.tags);
            errors.push(...result.errors);
          } else {
            errors.push(`${file.name}: ${result.errors.join(' ')}`);
          }
        } else if (lower.endsWith('.md') || lower.endsWith('.markdown') || lower.endsWith('.txt')) {
          const result = parseMarkdownImport(file.name, text);
          collectedNotes.push(...result.notes);
        } else {
          errors.push(`${file.name}: Unsupported file format. Please select .md or .json files.`);
        }
      } catch {
        errors.push(`${file.name}: Could not read file contents.`);
      }
    }

    if (collectedNotes.length > 0) {
      const count = importNotes(collectedNotes, collectedTags);
      setStatus({
        type: 'success',
        message: `Successfully imported ${count} ${count === 1 ? 'note' : 'notes'}.`,
        details: errors.length > 0 ? errors : undefined,
      });
    } else {
      setStatus({
        type: 'error',
        message: 'Import failed. No valid notes were found.',
        details: errors,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h2
              id="import-modal-title"
              className="text-base font-semibold text-[var(--text-primary)]"
            >
              Import Notes
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Import Markdown (.md) documents or SapphireIQ JSON backups (.json).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setStatus(null);
              onClose();
            }}
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
            aria-label="Close import modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void processFiles(e.dataTransfer.files);
          }}
          className={`mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center transition-colors ${
            isDragging
              ? 'border-[var(--accent-primary)] bg-indigo-500/5'
              : 'border-[var(--border-subtle)] bg-[var(--bg-app)]/50'
          }`}
        >
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--accent-primary)]">
            <FileUp className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Drop .md or .json files here
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Duplicate note IDs are automatically reassigned safely.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".md,.markdown,.txt,.json"
            onChange={(e) => {
              void processFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4338CA] dark:bg-[#818CF8] dark:text-slate-950"
          >
            Choose Files
          </button>
        </div>

        {status && (
          <div
            className={`mt-4 rounded-lg border p-3 text-xs ${
              status.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300'
            }`}
          >
            <div className="flex items-start gap-2">
              {status.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <div>
                <p className="font-medium">{status.message}</p>
                {status.details && status.details.length > 0 && (
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 opacity-90">
                    {status.details.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
