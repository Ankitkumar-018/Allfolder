import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { PdfEngine } from '../src/engine/engine.js';

const loadFont = async (p) => new Uint8Array(readFileSync(new URL(`../node_modules/@expo-google-fonts/${p}`, import.meta.url)));
const sample = readFileSync(new URL('../public/sample.pdf', import.meta.url));
const out = new URL('./out/', import.meta.url);
mkdirSync(out, { recursive: true });
const fresh = () => {
  const e = new PdfEngine(loadFont);
  e.open(sample);
  return e;
};
const texts = (e) => e.textRuns(0).map((r) => r.text);
const find = (e, s) => e.textRuns(0).find((r) => r.text.includes(s));

test('edit reuses the original font and leaves neighbours alone', async () => {
  const e = fresh();
  const before = texts(e);
  const run = find(e, 'quick brown fox');
  const next = run.text.replace('quick brown fox', 'brown quick fox');
  const warnings = await e.editRuns(0, [{ run, text: next }]);
  assert.deepEqual(warnings, []);
  assert.deepEqual(texts(e).sort(), before.map((t) => (t === run.text ? next : t)).sort());
  const edited = find(e, 'brown quick');
  assert.equal(edited.fontName.replace(/^.*\+/, ''), run.fontName.replace(/^.*\+/, ''));
  assert.ok(Math.abs(edited.x1 - run.x1) < 1.5);
  writeFileSync(new URL('edited.png', out), e.render(0, 1.5));
});

test('missing glyphs fall back to a look-alike font', async () => {
  const e = fresh();
  const warnings = await e.editRuns(0, [{ run: find(e, 'Project Proposal'), text: 'Zebra Quiz ₹' }]);
  assert.ok(warnings.length);
  assert.ok(find(e, 'Zebra Quiz'));
  assert.ok(!find(e, 'Project Proposal'));
});

test('empty text deletes; moved text lands at the new position', async () => {
  const e = fresh();
  await e.editRuns(0, [{ run: find(e, 'italic serif'), text: '' }]);
  assert.ok(!find(e, 'italic serif'));
  const lines = e.doc.loadPage(0).toStructuredText('preserve-whitespace').asText().split('\n');
  assert.ok(!lines.some((l) => l && !l.trim()), 'no orphaned spaces left behind');
  const run = find(e, 'Design');
  await e.editRuns(0, [{ run, text: 'Design', dx: 20, dy: 3 }]);
  assert.ok(Math.abs(find(e, 'Design').x - run.x - 20) < 0.5);
});

test('replace all, export objects, page operations', async () => {
  const e = fresh();
  const { count } = await e.replaceAll('00', '50', true);
  assert.equal(count, 3);
  const png = e.render(0, 0.2);
  const bytes = await e.export({
    0: [
      { type: 'text', x: 60, y: 600, text: 'Added text ₹500\nsecond line', size: 18, family: 'Arimo', color: '#c00000' },
      { type: 'image', x: 400, y: 600, w: 80, h: 80, data: png },
      { type: 'highlight', x: 40, y: 40, w: 200, h: 30, color: '#ffee00' },
      { type: 'ellipse', x: 300, y: 700, w: 90, h: 40, color: '#008800', stroke: 2 },
      { type: 'draw', x: 60, y: 700, w: 100, h: 40, points: [[0, 0], [0.5, 1], [1, 0]], color: '#0000ff', stroke: 2 },
      { type: 'link', x: 60, y: 600, w: 120, h: 20, url: 'example.com' },
    ],
  });
  assert.ok(!find(e, 'Added text'), 'working document is untouched by export');
  const r = new PdfEngine(loadFont);
  r.open(bytes);
  assert.ok(find(r, 'Added text ₹500'));
  assert.equal(r.doc.loadPage(0).getLinks()[0].getURI(), 'https://example.com');
  writeFileSync(new URL('exported.png', out), r.render(0, 1.5));
  r.insertBlank(1);
  r.movePage(1, 0);
  r.rotatePage(1, 90);
  assert.equal(r.info().pages.length, 2);
  assert.ok(r.info().pages[1].width > r.info().pages[1].height);
  // Text written on a rotated page reads upright in page space.
  await r.stamp(1, [{ type: 'text', x: 50, y: 50, text: 'On rotated page', size: 20, family: 'Tinos', color: '#000000' }]);
  const run = r.textRuns(1).find((t) => t.text === 'On rotated page');
  assert.ok(run && Math.abs(run.x - 50) < 0.5 && Math.abs(run.y - 68) < 0.5);
  r.deletePage(0);
  assert.equal(r.info().pages.length, 1);
});

test('form fields can be read and filled', () => {
  const e = new PdfEngine(loadFont);
  e.open(readFileSync(new URL('./form.pdf', import.meta.url)));
  assert.deepEqual(e.fields(0).map((f) => f.type), ['text', 'checkbox']);
  e.setField(0, 0, 'Hello form');
  e.setField(0, 1);
  assert.equal(e.fields(0)[0].value, 'Hello form');
  assert.notEqual(e.fields(0)[1].value, 'Off');
});

const paragraph = (e) => e.textBlocks(0).find((b) => b.spans[0].text.startsWith('Our team'));
// Deletes a phrase the way a user would: it may cross several spans.
const without = (spans, phrase) => {
  const from = spans.map((s) => s.text).join('').indexOf(phrase);
  assert.ok(from >= 0, `"${phrase}" not found`);
  let at = 0;
  return spans.map((s) => {
    const cut = (n) => Math.max(0, Math.min(s.text.length, n - at));
    const text = s.text.slice(0, cut(from)) + s.text.slice(cut(from + phrase.length));
    at += s.text.length;
    return { ...s, text };
  });
};
const plain = (block) => block.spans.map((s) => s.text).join('');

test('deleting words pulls the following text back up', async () => {
  const e = fresh();
  const block = paragraph(e);
  assert.ok(block.lineCount >= 3);
  assert.ok(!plain(block).includes('\n'), 'wrapped lines read as one flowing text');
  const spans = without(block.spans, 'will deliver the project in three phases over eight weeks. Each phase ');
  assert.deepEqual(await e.editBlock(0, { block, spans }), []);
  const after = paragraph(e);
  assert.ok(after.lineCount < block.lineCount);
  assert.ok(plain(after).startsWith('Our team ends with a review'));
  assert.ok(after.x1 <= block.x1 + 1, 'stays inside the paragraph width');
  assert.ok(after.runs.some((r) => r.bold && r.text.includes('feedback')), 'bold words stay bold');
  writeFileSync(new URL('reflow.png', out), e.render(0, 1.5));
});

test('removing a line break joins two lines', async () => {
  const e = fresh();
  const block = e.textBlocks(0).find((b) => b.spans.some((s) => s.text.includes('quick brown')));
  assert.equal(block.lineCount, 2);
  const spans = without(without(block.spans, 'sample document lets you try the editor. '), 'quick brown ');
  await e.editBlock(0, { block, spans: spans.map((s) => ({ ...s, text: s.text.replace('\n', ' ') })) });
  assert.ok(e.textRuns(0).some((r) => r.text.includes('change it. The fox')));
});

test('a line with several styles closes the gap after a deletion', async () => {
  const e = fresh();
  const block = e.textBlocks(0).find((b) => b.spans[0].text.startsWith('Prepared'));
  const bold = block.runs.find((r) => r.text === 'Acme Learning').x0;
  await e.editBlock(0, { block, spans: without(block.spans, 'Prepared ') });
  assert.ok(e.textRuns(0).find((r) => r.text === 'Acme Learning').x0 < bold - 20);
});

test('table cells are not merged into paragraphs', () => {
  const blocks = fresh().textBlocks(0);
  assert.ok(blocks.some((b) => plain(b) === 'Design'));
  assert.ok(blocks.some((b) => plain(b) === 'Development'));
});

test('typing past the page margin moves text to the next line', async () => {
  const e = fresh();
  const width = e.info().pages[0].width;
  const block = e.textBlocks(0).find((b) => plain(b).startsWith('An italic'));
  const spans = [{ run: block.spans[0].run, text: plain(block) + ' and it keeps going'.repeat(8) }];
  await e.editBlock(0, { block, spans });
  const lines = e.textRuns(0).filter((r) => r.text.includes('going'));
  assert.ok(lines.length > 1);
  assert.ok(lines.every((r) => r.x1 < width - 18));
});

test('a sentence already off the page is brought back, with no words lost', async () => {
  const e = fresh();
  const sentence = 'This sentence is far too long and runs right off the edge of the page for sure';
  await e.stamp(0, []);
  const run = e.textRuns(0).find((r) => r.text === 'Design');
  await e.editRuns(0, [{ run, text: sentence, dx: 300, dy: 300, size: 14 }]);
  const find_ = () => e.textBlocks(0).find((b) => plain(b).startsWith('This sentence is far'));
  const long = find_();
  assert.equal(plain(long), sentence);
  assert.ok(long.overflow);
  await e.editBlock(0, { block: long, spans: long.spans });
  const fixed = find_();
  assert.ok(!fixed.overflow && fixed.lineCount > 1);
  assert.equal(plain(fixed).replace(/\n/g, ' '), sentence);
  assert.ok(!e.textRuns(0).some((r) => r.x1 > e.info().pages[0].width));
});

test('long new text wraps inside the page', async () => {
  const e = fresh();
  await e.stamp(0, [{ type: 'text', x: 350, y: 600, text: 'word '.repeat(30).trim(), size: 14, family: 'Arimo', color: '#000000' }]);
  const added = e.textRuns(0).filter((r) => r.text.startsWith('word'));
  assert.ok(added.length > 1 && added.every((r) => r.x1 <= e.info().pages[0].width - 20));
});

const longer = (block, extra) => [{ run: block.spans[0].run, text: plain(block) + extra }];

test('text below moves down, keeping its spacing and font', async () => {
  const e = fresh();
  const at = (s) => e.textRuns(0).find((r) => r.text.startsWith(s));
  const block = e.textBlocks(0).find((b) => plain(b).startsWith('An italic'));
  const code = at('const total');
  const table = at('Design').y;
  const paragraphY = at('Our team').y;
  assert.deepEqual((await e.editBlock(0, { block, spans: longer(block, ' and it keeps going'.repeat(8)) })).filter((w) => /overlap/.test(w)), []);
  const moved = at('const total');
  assert.ok(moved.y - code.y > 8 && moved.y - code.y <= block.leading + 0.1, 'moved down about one line');
  const border = Math.min(...e.graphics(0).filter((g) => g.top > 200).map((g) => g.top));
  assert.ok(e.textBlocks(0).find((b) => plain(b).startsWith('const')).bottom < border, 'stops short of the table');
  assert.equal(moved.x, code.x);
  assert.ok(Math.abs(moved.x1 - code.x1) < 1);
  assert.equal(e.textRuns(0).filter((r) => r.text.startsWith('const total')).length, 1);
  assert.equal(at('Design').y, table, 'table text stays inside its borders');
  assert.equal(at('Our team').y, paragraphY);
  writeFileSync(new URL('pushed.png', out), e.render(0, 1.5));
});

test('growth into a table is reported and the table is left alone', async () => {
  const e = fresh();
  const block = e.textBlocks(0).find((b) => plain(b).startsWith('const total'));
  const table = e.textRuns(0).find((r) => r.text === 'Item').y;
  const warnings = await e.editBlock(0, { block, spans: longer(block, ' // more'.repeat(40)) });
  assert.ok(warnings.some((w) => /overlap/.test(w)));
  assert.equal(e.textRuns(0).find((r) => r.text === 'Item').y, table);
});

test('a chain of blocks below moves together', async () => {
  const e = fresh();
  await e.stamp(0, [0, 1, 2].map((i) => ({ type: 'text', x: 60, y: 560 + i * 40, text: `Row number ${i}`, size: 14, family: 'Arimo', color: '#000000' })));
  const rows = () => e.textRuns(0).filter((r) => r.text.startsWith('Row')).map((r) => r.y);
  const before = rows();
  const block = e.textBlocks(0).find((b) => plain(b).startsWith('Row number 0'));
  await e.editBlock(0, { block, spans: [{ run: block.spans[0].run, text: 'Row number 0\nsecond' }] });
  const after = rows().slice(-2);
  after.forEach((y, i) => assert.ok(Math.abs(y - before[i + 1] - block.leading) < 0.5));
});

test('restyling part of a line leaves the rest as it was', async () => {
  const e = fresh();
  const block = e.textBlocks(0).find((b) => plain(b).startsWith('An italic'));
  const run = block.runs[0];
  const text = plain(block);
  await e.editBlock(0, { block, spans: [
    { run: run.id, text: text.slice(0, 3) },
    { run: run.id, text: 'italic', style: { bold: true, color: '#c00000' } },
    { run: run.id, text: text.slice(9) },
  ] });
  const word = find(e, 'italic');
  assert.equal(word.text, 'italic');
  assert.ok(word.bold && word.color === '#c00000');
  const rest = e.textRuns(0).filter((r) => Math.abs(r.y - run.y) < 1 && r.text !== 'italic');
  assert.equal(rest.length, 2);
  assert.ok(rest.every((r) => r.bold === run.bold && r.color === run.color && r.fontName.replace(/^.*\+/, '') === run.fontName.replace(/^.*\+/, '')));
});
