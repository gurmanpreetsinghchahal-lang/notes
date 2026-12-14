import { X } from 'lucide-react';
import type { Tag } from '../types/note';

interface TagBadgeProps {
  tag: Tag;
  onRemove?: () => void;
  onClick?: () => void;
  active?: boolean;
}

export function TagBadge({ tag, onRemove, onClick, active = false }: TagBadgeProps) {
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
          active
            ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)] underline underline-offset-4'
            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        <span
          className="h-2 w-2 rounded-[2px] shrink-0"
          style={{ backgroundColor: tag.color }}
          aria-hidden="true"
        />
        <span>{tag.name}</span>
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] whitespace-nowrap shrink-0">
      <span
        className="h-2 w-2 rounded-[2px] shrink-0"
        style={{ backgroundColor: tag.color }}
        aria-hidden="true"
      />
      <span>{tag.name}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="ml-0.5 rounded p-0.5 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
          aria-label={`Remove ${tag.name} tag`}
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}
