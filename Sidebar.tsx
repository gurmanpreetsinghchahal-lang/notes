import {
  Clock,
  FileText,
  FolderOpen,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Pin,
  Plus,
  Settings,
  SlidersHorizontal,
  Star,
  Tag as TagIcon,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useMemo } from 'react';
import { useNoteStore } from '../store/noteStore';
import type { NavFilter } from '../types/note';
import { ThemeToggle } from './ThemeToggle';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenTagManager: () => void;
  onOpenImportModal: () => void;
}

export function Sidebar({
  mobileOpen,
  onCloseMobile,
  onOpenTagManager,
  onOpenImportModal,
}: SidebarProps) {
  const notes = useNoteStore((s) => s.notes);
  const tags = useNoteStore((s) => s.tags);
  const activeFilter = useNoteStore((s) => s.activeFilter);
  const activePage = useNoteStore((s) => s.activePage);
  const selectedTagId = useNoteStore((s) => s.selectedTagId);
  const selectedCategory = useNoteStore((s) => s.selectedCategory);
  const selectedCollection = useNoteStore((s) => s.selectedCollection);
  const sidebarCollapsed = useNoteStore((s) => s.sidebarCollapsed);

  const createNote = useNoteStore((s) => s.createNote);
  const setActiveFilter = useNoteStore((s) => s.setActiveFilter);
  const setActivePage = useNoteStore((s) => s.setActivePage);
  const setSelectedTagId = useNoteStore((s) => s.setSelectedTagId);
  const setSelectedCategory = useNoteStore((s) => s.setSelectedCategory);
  const setSelectedCollection = useNoteStore((s) => s.setSelectedCollection);
  const setSidebarCollapsed = useNoteStore((s) => s.setSidebarCollapsed);

  const counts = useMemo(() => {
    const active = notes.filter((n) => !n.isTrashed);
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = active.filter((n) => new Date(n.updatedAt).getTime() >= sevenDaysAgo);
    const favorites = active.filter((n) => n.isFavorite);
    const pinned = active.filter((n) => n.isPinned);
    const trash = notes.filter((n) => Boolean(n.isTrashed));

    const categoryMap = new Map<string, number>();
    const collectionMap = new Map<string, number>();

    active.forEach((n) => {
      if (n.category) {
        categoryMap.set(n.category, (categoryMap.get(n.category) ?? 0) + 1);
      }
      if (n.collection) {
        collectionMap.set(n.collection, (collectionMap.get(n.collection) ?? 0) + 1);
      }
    });

    return {
      all: active.length,
      recent: recent.length,
      favorites: favorites.length,
      pinned: pinned.length,
      trash: trash.length,
      categories: Array.from(categoryMap.entries()).sort((a, b) => a[0].localeCompare(b[0])),
      collections: Array.from(collectionMap.entries()).sort((a, b) => a[0].localeCompare(b[0])),
    };
  }, [notes]);

  const handleNavClick = (filter: NavFilter) => {
    setSelectedTagId(null);
    setSelectedCategory(null);
    setSelectedCollection(null);
    setActiveFilter(filter);
    onCloseMobile();
  };

  const navItems: {
    id: NavFilter;
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'all', label: 'All Notes', count: counts.all, icon: FileText },
    { id: 'recent', label: 'Recent Notes', count: counts.recent, icon: Clock },
    { id: 'favorites', label: 'Favorites', count: counts.favorites, icon: Star },
    { id: 'pinned', label: 'Pinned Notes', count: counts.pinned, icon: Pin },
    { id: 'trash', label: 'Trash', count: counts.trash, icon: Trash2 },
  ];

  const sidebarContent = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col bg-[var(--bg-sidebar)] text-[var(--text-primary)]">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3.5 py-3.5">
        <button
          type="button"
          onClick={() => handleNavClick('all')}
          className="flex min-w-0 items-center gap-2.5 text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-white shadow-xs dark:bg-[#818CF8] dark:text-slate-950 shrink-0">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4.5 w-4.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 3h12l4 6-10 12L2 9z" />
              <path d="M2 9h20" />
              <path d="M10 3l-2 6 4 12 4-12-2-6" />
            </svg>
          </span>
          {!isCollapsed && (
            <span className="truncate text-[15px] font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
              SapphireIQ Notes
            </span>
          )}
        </button>

        {/* Collapse on desktop, close on mobile */}
        <button
          type="button"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="hidden rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] lg:flex"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary Action: New Note */}
      <div className="px-3 pt-3 pb-2">
        <button
          type="button"
          onClick={() => {
            createNote();
            onCloseMobile();
          }}
          className={`flex w-full items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4338CA] dark:bg-[#818CF8] dark:text-slate-950 dark:hover:bg-[#6366F1] whitespace-nowrap ${
            isCollapsed ? 'px-0' : ''
          }`}
          title="New Note"
        >
          <Plus className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span>New Note</span>}
        </button>
      </div>

      {/* Scrollable Navigation */}
      <nav
        aria-label="Workspace navigation"
        className="flex-1 space-y-5 overflow-y-auto px-2.5 py-2"
      >
        {/* Main Views */}
        <div className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              activePage !== 'settings' &&
              activeFilter === item.id &&
              !selectedTagId &&
              !selectedCategory &&
              !selectedCollection;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={item.label}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--bg-secondary)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]/70 hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!isCollapsed && (
                  <span className="ml-2 text-xs text-[var(--text-secondary)] tabular-nums">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tags */}
        {!isCollapsed && (
          <div>
            <div className="mb-1.5 flex items-center justify-between px-2.5">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Tags
              </span>
              <button
                type="button"
                onClick={onOpenTagManager}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                title="Manage Tags"
              >
                <SlidersHorizontal className="h-3 w-3" />
                <span>Manage</span>
              </button>
            </div>
            <div className="space-y-0.5">
              {tags.map((tag) => {
                const count = notes.filter(
                  (n) => !n.isTrashed && n.tags.includes(tag.id)
                ).length;
                const isActive = selectedTagId === tag.id && activePage !== 'settings';

                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(null);
                      setSelectedCollection(null);
                      setActiveFilter('all');
                      setSelectedTagId(selectedTagId === tag.id ? null : tag.id);
                      onCloseMobile();
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                      isActive
                        ? 'bg-[var(--bg-secondary)] font-medium text-[var(--accent-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]/70 hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 rounded-[3px] shrink-0"
                        style={{ backgroundColor: tag.color }}
                      />
                      <span className="truncate">{tag.name}</span>
                    </span>
                    <span className="ml-2 text-xs text-[var(--text-secondary)] tabular-nums">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {isCollapsed && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={onOpenTagManager}
              title="Manage Tags"
              className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
            >
              <TagIcon className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Categories */}
        {!isCollapsed && counts.categories.length > 0 && (
          <div>
            <div className="mb-1.5 px-2.5">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Categories
              </span>
            </div>
            <div className="space-y-0.5">
              {counts.categories.map(([cat, count]) => {
                const isActive = selectedCategory === cat && activePage !== 'settings';
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedTagId(null);
                      setSelectedCollection(null);
                      setActiveFilter('all');
                      setSelectedCategory(selectedCategory === cat ? null : cat);
                      onCloseMobile();
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                      isActive
                        ? 'bg-[var(--bg-secondary)] font-medium text-[var(--accent-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]/70 hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <FolderOpen className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{cat}</span>
                    </span>
                    <span className="ml-2 text-xs text-[var(--text-secondary)] tabular-nums">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* My Collections */}
        {!isCollapsed && counts.collections.length > 0 && (
          <div>
            <div className="mb-1.5 px-2.5">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                My Collections
              </span>
            </div>
            <div className="space-y-0.5">
              {counts.collections.map(([col, count]) => {
                const isActive = selectedCollection === col && activePage !== 'settings';
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => {
                      setSelectedTagId(null);
                      setSelectedCategory(null);
                      setActiveFilter('all');
                      setSelectedCollection(selectedCollection === col ? null : col);
                      onCloseMobile();
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                      isActive
                        ? 'bg-[var(--bg-secondary)] font-medium text-[var(--accent-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]/70 hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Layers className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{col}</span>
                    </span>
                    <span className="ml-2 text-xs text-[var(--text-secondary)] tabular-nums">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {/* Footer Actions: Import Notes, Settings, Theme */}
      <div className="space-y-1 border-t border-[var(--border-subtle)] p-2.5">
        <button
          type="button"
          onClick={() => {
            onOpenImportModal();
            onCloseMobile();
          }}
          title="Import Notes"
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
        >
          <Upload className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span>Import Notes</span>}
        </button>

        <button
          type="button"
          onClick={() => {
            setActivePage('settings');
            onCloseMobile();
          }}
          title="Settings"
          className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
            activePage === 'settings'
              ? 'bg-[var(--bg-secondary)] text-[var(--accent-primary)]'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Settings className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span>Settings</span>}
        </button>

        <div className="pt-1">
          <ThemeToggle compact={isCollapsed} />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        aria-label="Sidebar"
        className={`hidden h-full border-r border-[var(--border-subtle)] transition-[width] duration-150 lg:block shrink-0 ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[250px]'
        }`}
      >
        {sidebarContent(sidebarCollapsed)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[270px] border-r border-[var(--border-subtle)] shadow-2xl">
            {sidebarContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
