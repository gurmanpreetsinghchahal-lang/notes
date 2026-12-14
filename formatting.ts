export interface TextSelectionResult {
  nextValue: string;
  nextSelectionStart: number;
  nextSelectionEnd: number;
}

/**
 * Wraps or toggles inline markdown syntax around the current selection.
 */
export function applyInlineFormat(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  prefix: string,
  suffix: string = prefix,
  placeholder: string = 'text'
): TextSelectionResult {
  const safeStart = Math.max(0, Math.min(selectionStart, value.length));
  const safeEnd = Math.max(safeStart, Math.min(selectionEnd, value.length));
  const selected = value.slice(safeStart, safeEnd);

  // Check if selected text is already wrapped inside prefix/suffix externally
  const before = value.slice(Math.max(0, safeStart - prefix.length), safeStart);
  const after = value.slice(safeEnd, safeEnd + suffix.length);
  if (before === prefix && after === suffix && selected.length > 0) {
    const nextValue =
      value.slice(0, safeStart - prefix.length) +
      selected +
      value.slice(safeEnd + suffix.length);
    return {
      nextValue,
      nextSelectionStart: safeStart - prefix.length,
      nextSelectionEnd: safeEnd - prefix.length,
    };
  }

  // Check if selected text itself starts with prefix and ends with suffix
  if (
    selected.length >= prefix.length + suffix.length &&
    selected.startsWith(prefix) &&
    selected.endsWith(suffix)
  ) {
    const unwrapped = selected.slice(prefix.length, selected.length - suffix.length);
    const nextValue = value.slice(0, safeStart) + unwrapped + value.slice(safeEnd);
    return {
      nextValue,
      nextSelectionStart: safeStart,
      nextSelectionEnd: safeStart + unwrapped.length,
    };
  }

  const innerText = selected.length > 0 ? selected : placeholder;
  const wrapped = `${prefix}${innerText}${suffix}`;
  const nextValue = value.slice(0, safeStart) + wrapped + value.slice(safeEnd);

  return {
    nextValue,
    nextSelectionStart: safeStart + prefix.length,
    nextSelectionEnd: safeStart + prefix.length + innerText.length,
  };
}

/**
 * Applies or toggles a line-level markdown prefix (headings, lists, blockquotes)
 * across all lines touched by the current selection.
 */
export function applyLinePrefix(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  prefix: string
): TextSelectionResult {
  const safeStart = Math.max(0, Math.min(selectionStart, value.length));
  const safeEnd = Math.max(safeStart, Math.min(selectionEnd, value.length));

  const lineStart = value.lastIndexOf('\n', safeStart - 1) + 1;
  const nextNewline = value.indexOf('\n', safeEnd);
  const lineEnd = nextNewline === -1 ? value.length : nextNewline;

  const selectedBlock = value.slice(lineStart, lineEnd);
  const lines = selectedBlock.split('\n');

  const isOrdered = prefix === '1. ';
  const headingRegex = /^#{1,3}\s+/;
  const isHeading = headingRegex.test(prefix);

  // Check if all non-empty lines already have this exact prefix
  const allAlreadyPrefixed = lines.every((line, idx) => {
    if (line.trim() === '' && lines.length > 1) return true;
    if (isOrdered) {
      return new RegExp(`^${idx + 1}\\.\\s+`).test(line) || /^\d+\.\s+/.test(line);
    }
    return line.startsWith(prefix);
  });

  const transformedLines = lines.map((line, idx) => {
    if (line.trim() === '' && lines.length > 1) return line;

    if (allAlreadyPrefixed) {
      if (isOrdered) {
        return line.replace(/^\d+\.\s+/, '');
      }
      return line.slice(prefix.length);
    }

    if (isHeading) {
      const stripped = line.replace(headingRegex, '');
      return `${prefix}${stripped}`;
    }

    if (isOrdered) {
      const stripped = line.replace(/^\d+\.\s+/, '');
      return `${idx + 1}. ${stripped}`;
    }

    return `${prefix}${line}`;
  });

  const replacement = transformedLines.join('\n');
  const nextValue = value.slice(0, lineStart) + replacement + value.slice(lineEnd);

  // Keep cursor / selection aligned meaningfully
  if (safeStart === safeEnd) {
    const delta = replacement.length - selectedBlock.length;
    const cursor = Math.max(lineStart, safeEnd + delta);
    return {
      nextValue,
      nextSelectionStart: cursor,
      nextSelectionEnd: cursor,
    };
  }

  return {
    nextValue,
    nextSelectionStart: lineStart,
    nextSelectionEnd: lineStart + replacement.length,
  };
}

export function insertCodeBlock(
  value: string,
  selectionStart: number,
  selectionEnd: number
): TextSelectionResult {
  const safeStart = Math.max(0, Math.min(selectionStart, value.length));
  const safeEnd = Math.max(safeStart, Math.min(selectionEnd, value.length));
  const selected = value.slice(safeStart, safeEnd);

  const needsLeadingNewline = safeStart > 0 && value[safeStart - 1] !== '\n';
  const needsTrailingNewline = safeEnd < value.length && value[safeEnd] !== '\n';

  const lead = needsLeadingNewline ? '\n' : '';
  const trail = needsTrailingNewline ? '\n' : '';
  const codeBody = selected.length > 0 ? selected : 'const example = "hello";';
  const block = `${lead}\`\`\`ts\n${codeBody}\n\`\`\`${trail}`;

  const nextValue = value.slice(0, safeStart) + block + value.slice(safeEnd);
  const bodyStart = safeStart + lead.length + '```ts\n'.length;

  return {
    nextValue,
    nextSelectionStart: bodyStart,
    nextSelectionEnd: bodyStart + codeBody.length,
  };
}

export function insertLink(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  url: string = 'https://',
  labelOverride?: string
): TextSelectionResult {
  const safeStart = Math.max(0, Math.min(selectionStart, value.length));
  const safeEnd = Math.max(safeStart, Math.min(selectionEnd, value.length));
  const selected = value.slice(safeStart, safeEnd);
  const label = labelOverride?.trim() || selected || 'link text';
  const cleanUrl = url.trim() || 'https://';

  const snippet = `[${label}](${cleanUrl})`;
  const nextValue = value.slice(0, safeStart) + snippet + value.slice(safeEnd);

  // If URL is placeholder, highlight the URL so user can type it immediately
  if (cleanUrl === 'https://') {
    const urlStart = safeStart + label.length + 3;
    return {
      nextValue,
      nextSelectionStart: urlStart,
      nextSelectionEnd: urlStart + cleanUrl.length,
    };
  }

  const endCursor = safeStart + snippet.length;
  return {
    nextValue,
    nextSelectionStart: endCursor,
    nextSelectionEnd: endCursor,
  };
}

export function insertTable(
  value: string,
  selectionStart: number,
  selectionEnd: number
): TextSelectionResult {
  const safeStart = Math.max(0, Math.min(selectionStart, value.length));
  const safeEnd = Math.max(safeStart, Math.min(selectionEnd, value.length));
  const needsLeadingNewline = safeStart > 0 && value[safeStart - 1] !== '\n';
  const prefix = needsLeadingNewline ? '\n\n' : '';

  const table =
    `${prefix}| Column 1 | Column 2 | Column 3 |\n` +
    `| --- | --- | --- |\n` +
    `| Item A | Details | Value |\n` +
    `| Item B | Details | Value |\n`;

  const nextValue = value.slice(0, safeStart) + table + value.slice(safeEnd);
  const firstHeaderStart = safeStart + prefix.length + 2;

  return {
    nextValue,
    nextSelectionStart: firstHeaderStart,
    nextSelectionEnd: firstHeaderStart + 'Column 1'.length,
  };
}

export function insertDivider(
  value: string,
  selectionStart: number,
  selectionEnd: number
): TextSelectionResult {
  const safeStart = Math.max(0, Math.min(selectionStart, value.length));
  const safeEnd = Math.max(safeStart, Math.min(selectionEnd, value.length));
  const needsLeadingNewline = safeStart > 0 && value[safeStart - 1] !== '\n';
  const prefix = needsLeadingNewline ? '\n\n' : '\n';
  const divider = `${prefix}---\n\n`;

  const nextValue = value.slice(0, safeStart) + divider + value.slice(safeEnd);
  const cursor = safeStart + divider.length;

  return {
    nextValue,
    nextSelectionStart: cursor,
    nextSelectionEnd: cursor,
  };
}
