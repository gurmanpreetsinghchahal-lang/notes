import { useEffect } from 'react';

export interface ShortcutHandlers {
  onBold?: () => void;
  onItalic?: () => void;
  onUnderline?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onLink?: () => void;
  onSave?: () => void;
}

export function useKeyboardShortcuts(
  handlers: ShortcutHandlers,
  isEditorFocused: boolean
): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isMod = event.ctrlKey || event.metaKey;
      if (!isMod) return;

      const key = event.key.toLowerCase();

      // Save works anywhere inside the editor workspace
      if (key === 's') {
        if (handlers.onSave) {
          event.preventDefault();
          handlers.onSave();
        }
        return;
      }

      // Formatting & history shortcuts apply when the writing area is active
      if (!isEditorFocused) return;

      if (key === 'b' && !event.shiftKey) {
        event.preventDefault();
        handlers.onBold?.();
      } else if (key === 'i' && !event.shiftKey) {
        event.preventDefault();
        handlers.onItalic?.();
      } else if (key === 'u' && !event.shiftKey) {
        event.preventDefault();
        handlers.onUnderline?.();
      } else if (key === 'k' && !event.shiftKey) {
        event.preventDefault();
        handlers.onLink?.();
      } else if (key === 'z' && event.shiftKey) {
        event.preventDefault();
        handlers.onRedo?.();
      } else if (key === 'y' && !event.shiftKey) {
        event.preventDefault();
        handlers.onRedo?.();
      } else if (key === 'z' && !event.shiftKey) {
        event.preventDefault();
        handlers.onUndo?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlers, isEditorFocused]);
}
