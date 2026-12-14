import {
  Bold,
  Code,
  FileCode2,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Table,
  Underline,
  Undo2,
} from 'lucide-react';
import { useState } from 'react';

export type ToolbarCommand =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strikethrough'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'bulletList'
  | 'orderedList'
  | 'blockquote'
  | 'inlineCode'
  | 'codeBlock'
  | 'table'
  | 'divider'
  | 'undo'
  | 'redo';

interface MarkdownToolbarProps {
  onCommand: (command: ToolbarCommand) => void;
  onInsertLink: (url: string, label?: string) => void;
  canUndo: boolean;
  canRedo: boolean;
  disabled?: boolean;
  showLinkPopover: boolean;
  onToggleLinkPopover: (open: boolean) => void;
}

interface ToolbarButtonProps {
  label: string;
  shortcut?: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}

function ToolbarButton({
  label,
  shortcut,
  onClick,
  disabled = false,
  children,
}: ToolbarButtonProps) {
  const titleText = shortcut ? `${label} (${shortcut})` : label;
  return (
    <button
      type="button"
      onMouseDown={(e) => {
        // Keep textarea selection intact when clicking formatting buttons
        e.preventDefault();
      }}
      onClick={onClick}
      disabled={disabled}
      title={titleText}
      aria-label={label}
      className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] disabled:pointer-events-none disabled:opacity-40 shrink-0"
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <div className="mx-1 h-4 w-px bg-[var(--border-subtle)] shrink-0" aria-hidden="true" />;
}

export function MarkdownToolbar({
  onCommand,
  onInsertLink,
  canUndo,
  canRedo,
  disabled = false,
  showLinkPopover,
  onToggleLinkPopover,
}: MarkdownToolbarProps) {
  const [linkUrl, setLinkUrl] = useState('https://');
  const [linkLabel, setLinkLabel] = useState('');

  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onInsertLink(linkUrl, linkLabel);
    setLinkUrl('https://');
    setLinkLabel('');
    onToggleLinkPopover(false);
  };

  return (
    <div className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 sm:px-5">
      <div className="flex flex-wrap items-center gap-0.5">
        <ToolbarButton
          label="Undo"
          shortcut="Ctrl/Cmd+Z"
          onClick={() => onCommand('undo')}
          disabled={disabled || !canUndo}
        >
          <Undo2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Redo"
          shortcut="Ctrl/Cmd+Shift+Z"
          onClick={() => onCommand('redo')}
          disabled={disabled || !canRedo}
        >
          <Redo2 className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarDivider />

        <ToolbarButton
          label="Bold"
          shortcut="Ctrl/Cmd+B"
          onClick={() => onCommand('bold')}
          disabled={disabled}
        >
          <Bold className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Italic"
          shortcut="Ctrl/Cmd+I"
          onClick={() => onCommand('italic')}
          disabled={disabled}
        >
          <Italic className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Underline"
          shortcut="Ctrl/Cmd+U"
          onClick={() => onCommand('underline')}
          disabled={disabled}
        >
          <Underline className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Strikethrough"
          onClick={() => onCommand('strikethrough')}
          disabled={disabled}
        >
          <Strikethrough className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarDivider />

        <ToolbarButton
          label="Heading 1"
          onClick={() => onCommand('h1')}
          disabled={disabled}
        >
          <Heading1 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Heading 2"
          onClick={() => onCommand('h2')}
          disabled={disabled}
        >
          <Heading2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Heading 3"
          onClick={() => onCommand('h3')}
          disabled={disabled}
        >
          <Heading3 className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarDivider />

        <ToolbarButton
          label="Bullet list"
          onClick={() => onCommand('bulletList')}
          disabled={disabled}
        >
          <List className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Numbered list"
          onClick={() => onCommand('orderedList')}
          disabled={disabled}
        >
          <ListOrdered className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Blockquote"
          onClick={() => onCommand('blockquote')}
          disabled={disabled}
        >
          <Quote className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarDivider />

        <ToolbarButton
          label="Inline code"
          onClick={() => onCommand('inlineCode')}
          disabled={disabled}
        >
          <Code className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Code block"
          onClick={() => onCommand('codeBlock')}
          disabled={disabled}
        >
          <FileCode2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Insert link"
          shortcut="Ctrl/Cmd+K"
          onClick={() => onToggleLinkPopover(!showLinkPopover)}
          disabled={disabled}
        >
          <LinkIcon className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Insert table"
          onClick={() => onCommand('table')}
          disabled={disabled}
        >
          <Table className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Horizontal divider"
          onClick={() => onCommand('divider')}
          disabled={disabled}
        >
          <Minus className="h-4 w-4" />
        </ToolbarButton>
      </div>

      {showLinkPopover && (
        <form
          onSubmit={handleLinkSubmit}
          className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-2.5 shadow-md"
        >
          <input
            type="text"
            value={linkLabel}
            onChange={(e) => setLinkLabel(e.target.value)}
            placeholder="Link text (optional)"
            className="h-8 min-w-[130px] flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com"
            required
            className="h-8 min-w-[180px] flex-[1.5] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
          <div className="flex items-center gap-1.5">
            <button
              type="submit"
              className="h-8 rounded-md bg-[#4F46E5] px-3 text-xs font-medium text-white hover:bg-[#4338CA] dark:bg-[#818CF8] dark:text-slate-950 whitespace-nowrap shrink-0"
            >
              Insert Link
            </button>
            <button
              type="button"
              onClick={() => onToggleLinkPopover(false)}
              className="h-8 rounded-md px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
