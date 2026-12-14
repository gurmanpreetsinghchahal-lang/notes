import { Menu, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ImportModal } from './components/ImportModal';
import { Sidebar } from './components/Sidebar';
import { TagManager } from './components/TagManager';
import { ToastContainer } from './components/Toast';
import { FavoritesPage } from './pages/FavoritesPage';
import { NotesPage } from './pages/NotesPage';
import { PinnedPage } from './pages/PinnedPage';
import { SettingsPage } from './pages/SettingsPage';
import { useNoteStore } from './store/noteStore';

export default function App() {
  const theme = useNoteStore((s) => s.theme);
  const activePage = useNoteStore((s) => s.activePage);
  const createNote = useNoteStore((s) => s.createNote);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tagManagerOpen, setTagManagerOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className="theme-transition flex h-screen w-full flex-col overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* Compact Mobile Header (hidden on desktop) */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <span className="text-sm font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
          SapphireIQ Notes
        </span>

        <button
          type="button"
          onClick={() => createNote()}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--accent-primary)] hover:bg-[var(--bg-secondary)]"
          aria-label="New note"
        >
          <Plus className="h-5 w-5" />
        </button>
      </header>

      {/* Main Three-Panel Shell */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onOpenTagManager={() => setTagManagerOpen(true)}
          onOpenImportModal={() => setImportModalOpen(true)}
        />

        {activePage === 'settings' ? (
          <SettingsPage onOpenImportModal={() => setImportModalOpen(true)} />
        ) : activePage === 'favorites' ? (
          <FavoritesPage />
        ) : activePage === 'pinned' ? (
          <PinnedPage />
        ) : (
          <NotesPage />
        )}
      </div>

      <TagManager isOpen={tagManagerOpen} onClose={() => setTagManagerOpen(false)} />
      <ImportModal isOpen={importModalOpen} onClose={() => setImportModalOpen(false)} />
      <ToastContainer />
    </div>
  );
}
