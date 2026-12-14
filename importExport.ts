import type { ExportBundle, Note, Tag } from '../types/note';

export interface ImportResult {
  success: boolean;
  notes: Note[];
  tags: Tag[];
  errors: string[];
}

const DEFAULT_TAG_COLORS = [
  '#4F46E5',
  '#0D9488',
  '#D97706',
  '#E11D48',
  '#0284C7',
  '#7C3AED',
];

function sanitizeFilename(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'untitled-note';
}

export function triggerFileDownload(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function formatNoteAsMarkdown(note: Note, tags: Tag[]): string {
  const tagNames = note.tags
    .map((id) => tags.find((t) => t.id === id)?.name)
    .filter((n): n is string => Boolean(n));

  const frontmatter = [
    '---',
    `title: "${(note.title || 'Untitled Note').replace(/"/g, '\\"')}"`,
    `updatedAt: "${note.updatedAt}"`,
    tagNames.length > 0 ? `tags: [${tagNames.map((t) => `"${t}"`).join(', ')}]` : null,
    '---',
    '',
  ]
    .filter((line) => line !== null)
    .join('\n');

  const body = note.content.trim().startsWith('# ')
    ? note.content
    : `# ${note.title || 'Untitled Note'}\n\n${note.content}`;

  return `${frontmatter}${body}\n`;
}

export function exportNoteAsMarkdown(note: Note, tags: Tag[]): void {
  const content = formatNoteAsMarkdown(note, tags);
  triggerFileDownload(
    content,
    `${sanitizeFilename(note.title || 'untitled')}.md`,
    'text/markdown;charset=utf-8'
  );
}

export function exportNoteAsJson(note: Note): void {
  const payload = JSON.stringify(note, null, 2);
  triggerFileDownload(
    payload,
    `${sanitizeFilename(note.title || 'untitled')}.json`,
    'application/json;charset=utf-8'
  );
}

export function exportMultipleNotesAsMarkdown(notes: Note[], tags: Tag[]): void {
  notes.forEach((note, index) => {
    setTimeout(() => {
      exportNoteAsMarkdown(note, tags);
    }, index * 120);
  });
}

export function exportCollectionAsJson(notes: Note[], tags: Tag[]): void {
  const bundle: ExportBundle = {
    app: 'SapphireIQ Notes',
    version: 1,
    exportedAt: new Date().toISOString(),
    notes,
    tags,
  };
  const dateStamp = new Date().toISOString().slice(0, 10);
  triggerFileDownload(
    JSON.stringify(bundle, null, 2),
    `sapphireiq-notes-backup-${dateStamp}.json`,
    'application/json;charset=utf-8'
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateAndNormalizeNote(raw: unknown): Note | null {
  if (!isRecord(raw)) return null;

  if (typeof raw.title !== 'string' || typeof raw.content !== 'string') {
    return null;
  }

  const now = new Date().toISOString();
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : crypto.randomUUID();
  const createdAt =
    typeof raw.createdAt === 'string' && !Number.isNaN(Date.parse(raw.createdAt))
      ? raw.createdAt
      : now;
  const updatedAt =
    typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt))
      ? raw.updatedAt
      : now;

  return {
    id,
    title: raw.title.trim() || 'Untitled Note',
    content: raw.content,
    tags: Array.isArray(raw.tags)
      ? raw.tags.filter((t): t is string => typeof t === 'string')
      : [],
    category: typeof raw.category === 'string' ? raw.category : undefined,
    collection: typeof raw.collection === 'string' ? raw.collection : undefined,
    isPinned: Boolean(raw.isPinned),
    isFavorite: Boolean(raw.isFavorite),
    isTrashed: Boolean(raw.isTrashed),
    trashedAt: typeof raw.trashedAt === 'string' ? raw.trashedAt : null,
    createdAt,
    updatedAt,
  };
}

function validateAndNormalizeTag(raw: unknown, idx: number): Tag | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== 'string' || typeof raw.name !== 'string') return null;
  if (!raw.id.trim() || !raw.name.trim()) return null;

  return {
    id: raw.id.trim(),
    name: raw.name.trim(),
    color:
      typeof raw.color === 'string' && raw.color.trim()
        ? raw.color.trim()
        : DEFAULT_TAG_COLORS[idx % DEFAULT_TAG_COLORS.length],
  };
}

export function parseJsonImport(rawText: string, existingIds: Set<string>): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      success: false,
      notes: [],
      tags: [],
      errors: ['Invalid JSON file format. Please check the file contents.'],
    };
  }

  let candidateNotes: unknown[] = [];
  let candidateTags: unknown[] = [];

  if (Array.isArray(parsed)) {
    candidateNotes = parsed;
  } else if (isRecord(parsed)) {
    if (Array.isArray(parsed.notes)) {
      candidateNotes = parsed.notes;
      if (Array.isArray(parsed.tags)) {
        candidateTags = parsed.tags;
      }
    } else if (typeof parsed.title === 'string' && typeof parsed.content === 'string') {
      candidateNotes = [parsed];
    } else {
      return {
        success: false,
        notes: [],
        tags: [],
        errors: ['JSON does not match SapphireIQ note or backup schema.'],
      };
    }
  } else {
    return {
      success: false,
      notes: [],
      tags: [],
      errors: ['Unsupported JSON structure.'],
    };
  }

  const validNotes: Note[] = [];
  const errors: string[] = [];
  const seenIds = new Set(existingIds);

  candidateNotes.forEach((item, index) => {
    const normalized = validateAndNormalizeNote(item);
    if (!normalized) {
      errors.push(`Entry #${index + 1} is missing required string fields (title, content).`);
      return;
    }

    // Handle duplicate IDs safely by issuing a fresh unique ID
    if (seenIds.has(normalized.id)) {
      normalized.id = crypto.randomUUID();
    }
    seenIds.add(normalized.id);
    validNotes.push(normalized);
  });

  const validTags: Tag[] = [];
  candidateTags.forEach((item, index) => {
    const tag = validateAndNormalizeTag(item, index);
    if (tag) {
      validTags.push(tag);
    }
  });

  if (validNotes.length === 0) {
    return {
      success: false,
      notes: [],
      tags: [],
      errors: errors.length > 0 ? errors : ['No valid notes found in the JSON file.'],
    };
  }

  return {
    success: true,
    notes: validNotes,
    tags: validTags,
    errors,
  };
}

export function parseMarkdownImport(filename: string, rawText: string): ImportResult {
  const trimmed = rawText.replace(/\r\n/g, '\n');
  let title = filename.replace(/\.(md|markdown|txt)$/i, '').replace(/[-_]+/g, ' ').trim();
  let content = trimmed;

  // Strip optional YAML frontmatter if present
  if (trimmed.startsWith('---\n')) {
    const endIdx = trimmed.indexOf('\n---\n', 4);
    if (endIdx !== -1) {
      const fm = trimmed.slice(4, endIdx);
      const titleMatch = fm.match(/^title:\s*["']?(.+?)["']?\s*$/m);
      if (titleMatch && titleMatch[1]) {
        title = titleMatch[1].trim();
      }
      content = trimmed.slice(endIdx + 5).trimStart();
    }
  }

  // Or extract first H1 heading as title if not set from frontmatter
  const h1Match = content.match(/^#\s+(.+)$/m);
  if (h1Match && h1Match[1] && (!title || title === 'untitled')) {
    title = h1Match[1].trim();
  }

  const now = new Date().toISOString();
  const note: Note = {
    id: crypto.randomUUID(),
    title: title || 'Imported Note',
    content,
    tags: [],
    isPinned: false,
    isFavorite: false,
    isTrashed: false,
    trashedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  return {
    success: true,
    notes: [note],
    tags: [],
    errors: [],
  };
}
