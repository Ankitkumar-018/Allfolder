// Word wrapping for styled text.

/**
 * @param spans [{ text, style }] where `measure(span, text)` gives widths in points
 * @returns lines: [{ words: [{ pieces, width, space }], width, last }]
 */
export function wrap(spans, measure, widthFor) {
  const lines = [];
  let line = { words: [], width: 0 };
  let word = null;
  let space = null; // the blank waiting in front of the next word

  const endWord = () => {
    if (!word) return;
    const gap = line.words.length && word.space ? word.space.width : 0;
    if (line.words.length && line.width + gap + word.width > widthFor(lines.length) + 0.5) {
      lines.push(line);
      line = { words: [], width: 0 };
    }
    line.width += (line.words.length && word.space ? word.space.width : 0) + word.width;
    line.words.push(word);
    word = null;
  };

  for (const span of spans) {
    for (const part of span.text.split(/(\n| )/)) {
      if (part === '') continue;
      if (part === '\n') {
        endWord();
        lines.push({ ...line, last: true });
        line = { words: [], width: 0 };
        space = null;
      } else if (part === ' ') {
        endWord();
        const width = measure(span, ' ');
        space = { span, width: (space?.width || 0) + width, count: (space?.count || 0) + 1 };
      } else {
        word ??= { pieces: [], width: 0, space };
        space = null;
        const width = measure(span, part);
        word.pieces.push({ span, text: part, width });
        word.width += width;
      }
    }
  }
  endWord();
  lines.push({ ...line, last: true });
  while (lines.length && !lines.at(-1).words.length) lines.pop();
  if (lines.length) lines.at(-1).last = true;
  return lines;
}

/** Room for a newly added text box starting at `x`. */
export const newTextWidth = (pageWidth, x) => Math.max(40, pageWidth - x - 24);
