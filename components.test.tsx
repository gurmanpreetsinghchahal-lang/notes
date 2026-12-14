import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { MarkdownPreview } from '../components/MarkdownPreview';
import { INITIAL_NOTES, INITIAL_TAGS, useNoteStore } from '../store/noteStore';

describe('SapphireIQ Notes UI & Components', () => {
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

  it('sanitizes unsafe HTML while preserving safe underline tags in MarkdownPreview', () => {
    render(
      <MarkdownPreview
        content={
          'Hello <u>underlined</u> world <script>window.__xss=1</script> [bad](javascript:alert(1))'
        }
      />
    );

    expect(screen.getByText('underlined').tagName.toLowerCase()).toBe('u');
    expect(document.querySelector('script')).toBeNull();
    const link = screen.getByText('bad').closest('a');
    expect(link?.getAttribute('href')).toBeNull();
  });

  it('applies toolbar formatting to selected editor text and autosaves after debounce', async () => {
    vi.useFakeTimers();
    render(<App />);

    const textarea = screen.getByLabelText('Markdown editor') as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: 'Hello SapphireIQ' } });
    textarea.setSelectionRange(6, 16);

    const boldButton = screen.getByRole('button', { name: 'Bold' });
    fireEvent.click(boldButton);

    expect(textarea.value).toBe('Hello **SapphireIQ**');
    expect(screen.getAllByText('Saving...').length).toBeGreaterThan(0);

    await act(async () => {
      vi.advanceTimersByTime(700);
    });

    const updated = useNoteStore
      .getState()
      .notes.find((n) => n.id === INITIAL_NOTES[0].id);
    expect(updated?.content).toBe('Hello **SapphireIQ**');
    expect(useNoteStore.getState().autosaveStatus).toBe('saved');

    vi.useRealTimers();
  });

  it('filters notes live via search bar and toggles dark theme', () => {
    render(<App />);

    const searchInput = screen.getByLabelText('Search notes');
    fireEvent.change(searchInput, { target: { value: 'Architecture' } });

    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === 'H3' &&
          element.textContent === 'Q4 Knowledge Base Architecture'
      )
    ).toBeInTheDocument();
    expect(screen.queryByText('Weekend Reading & Synthesis')).not.toBeInTheDocument();

    const themeButton = screen.getByRole('button', { name: 'Switch to dark mode' });
    fireEvent.click(themeButton);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(useNoteStore.getState().theme).toBe('dark');
  });
});
