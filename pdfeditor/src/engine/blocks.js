// Groups text runs into lines and paragraphs, so that text can flow between lines.

const BULLET = /^\s*([•◦▪‣●○\-–*]|\(?\d{1,3}[.)]|\(?[a-zA-Z][.)])\s/;

function toLines(runs) {
  const lines = [];
  for (const run of runs) {
    const line = lines.at(-1);
    const gap = line ? run.x0 - line.x1 : 0;
    if (line && Math.abs(run.y - line.y) < run.size * 0.2 && gap > -run.size && gap < run.size * 1.5) {
      line.runs.push(run);
      line.x1 = Math.max(line.x1, run.x1);
      line.top = Math.min(line.top, run.top);
      line.bottom = Math.max(line.bottom, run.bottom);
    } else {
      lines.push({ runs: [run], x0: run.x0, x1: run.x1, y: run.y, top: run.top, bottom: run.bottom });
    }
  }
  for (const line of lines) {
    // The style covering most characters decides the line's size.
    line.size = line.runs.reduce((a, b) => (b.text.length > a.text.length ? b : a)).size;
  }
  return lines;
}

const mid = (l) => (l.x0 + l.x1) / 2;

function continues(block, line) {
  const prev = block.at(-1);
  const gap = line.y - prev.y;
  if (Math.abs(line.size - prev.size) > 0.5) return false;
  if (gap < prev.size * 0.8 || gap > prev.size * 1.9) return false;
  if (block.length > 1 && Math.abs(gap - (prev.y - block.at(-2).y)) > prev.size * 0.2) return false;
  const left = Math.abs(line.x0 - prev.x0) < 2;
  // The first line of a paragraph may be indented.
  const indented = block.length === 1 && prev.x0 - line.x0 > 2 && prev.x0 - line.x0 < prev.size * 4;
  const centred = Math.abs(mid(line) - mid(prev)) < 1.5;
  return left || indented || centred;
}

/** Width of the first word of a line, including the space that would precede it. */
function firstWordWidth(line) {
  const chars = line.runs[0].chars;
  const end = chars.findIndex((c) => !c.c.trim());
  const word = end < 0 ? chars : chars.slice(0, end);
  return word.at(-1).x1 - word[0].x0 + line.size * 0.25;
}

function describe(lines) {
  const x1 = Math.max(...lines.map((l) => l.x1));
  const rest = lines.slice(1);
  const x0 = Math.min(...(rest.length ? rest : lines).map((l) => l.x0));
  const centred = rest.length > 0 && lines.every((l) => Math.abs(mid(l) - mid(lines[0])) < 1.5)
    && lines.some((l) => Math.abs(l.x0 - lines[0].x0) > 2);
  const justified = !centred && lines.length > 2 && lines.slice(0, -1).every((l) => x1 - l.x1 < 1);
  const left = centred ? Math.min(...lines.map((l) => l.x0)) : x0;

  // Spans keep each piece of text tied to the run whose style it has.
  const spans = [];
  lines.forEach((line, i) => {
    if (i) {
      const prev = lines[i - 1];
      // A break is "hard" when the next word would have fitted on the previous line.
      const hard = BULLET.test(line.runs[0].text)
        || (!centred && prev.x1 + firstWordWidth(line) < x1 - 1) || centred;
      const last = spans.at(-1);
      if (hard) last.text += '\n';
      else if (!/[-\s]$/.test(last.text)) last.text += ' ';
    }
    line.runs.forEach((run, j) => {
      const before = line.runs[j - 1];
      if (before && run.x0 - before.x1 > run.size * 0.15) spans.at(-1).text += ' ';
      spans.push({ run: run.id, text: run.text });
    });
  });

  const leading = lines.length > 1
    ? (lines.at(-1).y - lines[0].y) / (lines.length - 1)
    : lines[0].size * 1.2;
  return {
    runs: lines.flatMap((l) => l.runs),
    spans,
    lineCount: lines.length,
    align: centred ? 'center' : justified ? 'justify' : 'left',
    x0: left,
    x1,
    y: lines[0].y,
    indent: centred ? 0 : lines[0].x0 - left,
    leading,
    size: lines[0].size,
    top: lines[0].top,
    bottom: lines.at(-1).bottom,
  };
}

export function toBlocks(runs) {
  const groups = [];
  for (const line of toLines(runs)) {
    // Columns interleave, so look at every open paragraph and not only the latest.
    const group = groups.findLast((g) => continues(g, line));
    if (group) group.push(line);
    else groups.push([line]);
  }
  return groups.map((lines, id) => ({ id, ...describe(lines) }));
}
