import { describe, expect, it } from 'vitest';
import {
  applyInlineFormat,
  applyLinePrefix,
  insertCodeBlock,
  insertDivider,
  insertLink,
  insertTable,
} from '../utils/formatting';

describe('formatting utilities', () => {
  it('wraps selected text with bold syntax and toggles off when already wrapped', () => {
    const input = 'Hello World';
    const bolded = applyInlineFormat(input, 0, 11, '**', '**', 'bold text');
    expect(bolded.nextValue).toBe('**Hello World**');
    expect(bolded.nextSelectionStart).toBe(2);
    expect(bolded.nextSelectionEnd).toBe(13);

    const unbolded = applyInlineFormat(
      bolded.nextValue,
      bolded.nextSelectionStart,
      bolded.nextSelectionEnd,
      '**',
      '**'
    );
    expect(unbolded.nextValue).toBe('Hello World');
  });

  it('wraps selected text with italic, underline, strikethrough, and inline code', () => {
    expect(applyInlineFormat('sample', 0, 6, '*', '*').nextValue).toBe('*sample*');
    expect(applyInlineFormat('sample', 0, 6, '<u>', '</u>').nextValue).toBe('<u>sample</u>');
    expect(applyInlineFormat('sample', 0, 6, '~~', '~~').nextValue).toBe('~~sample~~');
    expect(applyInlineFormat('sample', 0, 6, '`', '`').nextValue).toBe('`sample`');
  });

  it('applies and replaces heading levels and toggles lists and blockquotes', () => {
    const h1 = applyLinePrefix('Section Title', 0, 13, '# ');
    expect(h1.nextValue).toBe('# Section Title');

    const h2 = applyLinePrefix(h1.nextValue, 0, h1.nextValue.length, '## ');
    expect(h2.nextValue).toBe('## Section Title');

    const multi = applyLinePrefix('One\nTwo', 0, 7, '- ');
    expect(multi.nextValue).toBe('- One\n- Two');

    const ordered = applyLinePrefix('Alpha\nBeta', 0, 10, '1. ');
    expect(ordered.nextValue).toBe('1. Alpha\n2. Beta');

    const quoted = applyLinePrefix('Note line', 0, 4, '> ');
    expect(quoted.nextValue).toBe('> Note line');
  });

  it('inserts links, code blocks, tables, and dividers cleanly', () => {
    const linked = insertLink('Visit Docs now', 6, 10, 'https://example.com');
    expect(linked.nextValue).toBe('Visit [Docs](https://example.com) now');

    const code = insertCodeBlock('let x = 1;', 0, 10);
    expect(code.nextValue).toContain('```ts\nlet x = 1;\n```');

    const table = insertTable('', 0, 0);
    expect(table.nextValue).toContain('| Column 1 | Column 2 | Column 3 |');

    const divider = insertDivider('Above', 5, 5);
    expect(divider.nextValue).toContain('---');
  });
});
