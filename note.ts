export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  category?: string;
  collection?: string;
  isPinned: boolean;
  isFavorite: boolean;
  isTrashed?: boolean;
  trashedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export type ThemeMode = 'light' | 'dark';

export type EditorMode = 'editor' | 'preview' | 'split';

export type NavFilter = 'all' | 'recent' | 'favorites' | 'pinned' | 'trash';

export type ActivePage = 'notes' | 'favorites' | 'pinned' | 'settings';

export type SortOrder = 'newest' | 'oldest' | 'title';

export type AutosaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface EditorPreferences {
  useMonospace: boolean;
  fontSize: 'sm' | 'base' | 'lg';
  defaultEditorMode: EditorMode;
  autosaveDelayMs: number;
  spellCheck: boolean;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface ExportBundle {
  app: 'SapphireIQ Notes';
  version: number;
  exportedAt: string;
  notes: Note[];
  tags: Tag[];
}
