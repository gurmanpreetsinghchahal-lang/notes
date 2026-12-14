import { defaultSchema } from 'rehype-sanitize';

/**
 * Custom sanitize schema extending rehype-sanitize defaults:
 * - Explicitly allows <u> for underline support
 * - Strictly blocks unsafe protocols (only http, https, mailto)
 * - Disallows scripts, iframes, style attributes, and inline event handlers
 */
export const markdownSanitizeSchema = {
  ...defaultSchema,
  tagNames: Array.from(new Set([...(defaultSchema.tagNames || []), 'u', 'input'])),
  attributes: {
    ...defaultSchema.attributes,
    a: ['href', 'title', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'width', 'height'],
    input: [
      ['type', 'checkbox'],
      'checked',
      'disabled',
    ],
    code: [['className', /^language-[\w-]+$/]],
    u: [],
  },
  protocols: {
    href: ['http', 'https', 'mailto'],
    src: ['http', 'https'],
  },
};

/**
 * Extracts a clean plain-text snippet from Markdown for card previews.
 */
export function getMarkdownPreviewText(content: string, maxLength = 140): string {
  if (!content) return '';

  const plain = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/(\*\*|__|\*|_|~~|<u>|<\/u>)/g, '')
    .replace(/^>\s?/gm, '')
    .replace(/^[-*+]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/^---$/gm, '')
    .replace(/\|/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength).trimEnd()}…`;
}

export function getNoteStats(content: string): {
  words: number;
  characters: number;
  readingTimeMinutes: number;
} {
  const trimmed = content.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const characters = content.length;
  const readingTimeMinutes = Math.max(1, Math.ceil(words / 200));
  return { words, characters, readingTimeMinutes };
}
