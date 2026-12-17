const $ = id => document.getElementById(id);
const canvas = $('canvas'), ctx = canvas.getContext('2d');
const original = document.createElement('canvas');
const octx = original.getContext('2d', { willReadFrequently: true });
const overlay = $('overlay'), wrap = $('wrap'), stage = $('stage');

const GOOGLE_FONTS = [
  'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 'Inter', 'Oswald',
  'Raleway', 'Nunito', 'Ubuntu', 'PT Sans', 'Source Sans 3', 'Noto Sans',
  'Work Sans', 'Rubik', 'Barlow', 'Barlow Condensed', 'Roboto Condensed',
  'Bebas Neue', 'Anton', 'Archivo Black', 'Fjalla One',
  'Merriweather', 'Playfair Display', 'Lora', 'PT Serif', 'Roboto Slab',
  'EB Garamond', 'Libre Baskerville', 'Arvo',
  'Roboto Mono', 'Source Code Pro', 'Courier Prime',
  'Pacifico', 'Lobster', 'Dancing Script', 'Great Vibes', 'Caveat',
  'Comic Neue', 'Permanent Marker', 'Noto Sans Devanagari', 'Hind',
];
// Fonts that may already be on the computer (macOS, Windows, MS Office).
// Only the installed ones are used.
const SYSTEM_FONTS = [
  'Arial', 'Arial Narrow', 'Arial Rounded MT Bold', 'Helvetica', 'Helvetica Neue',
  'Times New Roman', 'Times', 'Georgia', 'Verdana', 'Tahoma', 'Trebuchet MS',
  'Courier New', 'Impact', 'Comic Sans MS', 'Avenir', 'Avenir Next',
  'Avenir Next Condensed', 'Futura', 'Gill Sans', 'Optima', 'Candara', 'Calibri',
  'Cambria', 'Constantia', 'Corbel', 'Consolas', 'Segoe UI', 'Franklin Gothic Medium',
  'Century Gothic', 'Century Schoolbook', 'Book Antiqua', 'Bookman Old Style',
  'Garamond', 'Baskerville Old Face', 'Palatino', 'Palatino Linotype', 'Baskerville', 'Didot', 'Bodoni 72',
  'Hoefler Text', 'Big Caslon', 'Cochin', 'Charter', 'Rockwell', 'Copperplate',
  'American Typewriter', 'Geneva', 'Lucida Grande', 'Menlo', 'Monaco',
  'Phosphate', 'DIN Alternate', 'DIN Condensed', 'Chalkboard SE', 'Marker Felt',
  'Noteworthy', 'Snell Roundhand', 'Apple Chancery', 'Brush Script MT',
  'Monotype Corsiva', 'Lucida Calligraphy', 'Old English Text MT',
].filter(isInstalled);

// A missing font falls back to the generic one, so its width would not change.
function isInstalled(family) {
  const g = document.createElement('canvas').getContext('2d');
  const width = list => { g.font = `72px ${list}`; return g.measureText('mmmwwwlliI10@QR').width; };
  return ['monospace', 'serif'].some(base => width(`"${family}", ${base}`) !== width(base));
}
const fonts = [...SYSTEM_FONTS, ...GOOGLE_FONTS];

const LATIN_FONTS = [...fonts];

// Other scripts have their own fonts; Latin fonts would silently fall back.
const SCRIPTS = [
  [/\p{Script=Devanagari}/u, ['Noto Sans Devanagari', 'Noto Serif Devanagari', 'Hind', 'Mukta', 'Tiro Devanagari Hindi', 'Baloo 2', 'Kalam', 'Rozha One', 'Poppins']],
  [/\p{Script=Bengali}/u, ['Noto Sans Bengali', 'Noto Serif Bengali', 'Hind Siliguri', 'Baloo Da 2']],
  [/\p{Script=Tamil}/u, ['Noto Sans Tamil', 'Noto Serif Tamil', 'Hind Madurai', 'Baloo Thambi 2']],
  [/\p{Script=Telugu}/u, ['Noto Sans Telugu', 'Noto Serif Telugu', 'Hind Guntur', 'Baloo Tammudu 2']],
  [/\p{Script=Gujarati}/u, ['Noto Sans Gujarati', 'Noto Serif Gujarati', 'Hind Vadodara', 'Baloo Bhai 2']],
  [/\p{Script=Gurmukhi}/u, ['Noto Sans Gurmukhi', 'Noto Serif Gurmukhi', 'Mukta Mahee', 'Baloo Paaji 2']],
  [/\p{Script=Kannada}/u, ['Noto Sans Kannada', 'Noto Serif Kannada', 'Baloo Tamma 2']],
  [/\p{Script=Malayalam}/u, ['Noto Sans Malayalam', 'Noto Serif Malayalam', 'Baloo Chettan 2']],
  [/\p{Script=Arabic}/u, ['Noto Sans Arabic', 'Noto Naskh Arabic', 'Noto Nastaliq Urdu', 'Cairo', 'Amiri']],
  [/[\p{Script=Hiragana}\p{Script=Katakana}]/u, ['Noto Sans JP', 'Noto Serif JP']],
  [/\p{Script=Hangul}/u, ['Noto Sans KR', 'Noto Serif KR']],
  [/\p{Script=Han}/u, ['Noto Sans SC', 'Noto Serif SC', 'Noto Sans JP']],
];
for (const [, list] of SCRIPTS) {
  for (const f of list) {
    if (!GOOGLE_FONTS.includes(f)) { GOOGLE_FONTS.push(f); fonts.push(f); }
  }
}
const fontsFor = text => SCRIPTS.find(([re]) => re.test(text))?.[1] ?? LATIN_FONTS;

let regions = [], selected = null, showOriginal = false;

const status = msg => { $('status').textContent = msg; };
const tick = () => new Promise(r => setTimeout(r, 20));

// ---------- fonts ----------

// One stylesheet per family, so one unavailable family cannot break the rest.
function addStylesheet(family) {
  return new Promise(resolve => {
    const name = family.replace(/ /g, '+');
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    const url = `https://fonts.googleapis.com/css2?family=${name}`;
    link.href = `${url}:ital,wght@0,300;0,400;0,500;0,700;0,900;1,400;1,700&display=swap`;
    link.onload = resolve;
    link.onerror = () => {
      // Single-weight families reject the weight list; ask for the default.
      link.onerror = resolve;
      link.href = `${url}&display=swap`;
    };
    document.head.appendChild(link);
  });
}
const stylesheets = Promise.all(GOOGLE_FONTS.map(addStylesheet));

// Canvas can only use a web font after its files have been downloaded.
async function loadFonts(text) {
  await stylesheets;
  const jobs = [];
  for (const f of fontsFor(text).filter(f => GOOGLE_FONTS.includes(f))) {
    for (const v of ['300', '400', '500', '700', '900', 'italic 400', 'italic 700']) {
      jobs.push(document.fonts.load(`${v} 40px "${f}"`, text).catch(() => {}));
    }
  }
  await Promise.all(jobs);
}

// "Baskerville Old Face" comes with Windows / MS Office and may not be shared
// with a web page, so elsewhere its closest relative stands in, and says so.
const OLD_FACE = ['Baskerville Old Face', 'Baskerville'].find(f => SYSTEM_FONTS.includes(f)) ?? 'Libre Baskerville';

function fillFontList() {
  const label = OLD_FACE === 'Baskerville Old Face' ? 'Baskerville Old Face Italic'
    : `Baskerville Old Face Italic (look-alike: ${OLD_FACE})`;
  $('font').replaceChildren(new Option(label, '@oldface'), ...[...fonts].sort().map(f => new Option(f, f)));
}
fillFontList();

$('fontFile').onchange = async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file || !selected) return;
  const region = selected;
  const family = file.name.replace(/\.\w+$/, '').replace(/["\\]/g, '');
  try {
    const face = new FontFace(family, await file.arrayBuffer());
    await face.load();
    document.fonts.add(face);
  } catch {
    status('That file could not be read as a font.');
    return;
  }
  if (!fonts.includes(family)) fonts.push(family);
  fillFontList();
  applyFont(region, { font: family, weight: 400, italic: false });
  region.style.reuse = false;
  region.edited = true;
  show();
};

// ---------- image loading ----------

async function openImage(file) {
  if (!file || !file.type.startsWith('image/')) return;
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    status('That image format is not supported.');
    return;
  }
  original.width = canvas.width = bitmap.width;
  original.height = canvas.height = bitmap.height;
  octx.drawImage(bitmap, 0, 0);
  regions = [];
  selected = null;
  $('empty').hidden = true;
  wrap.hidden = false;
  $('detect').disabled = $('pick').disabled = $('add').disabled = $('rubber').disabled = $('scan').disabled = $('addImage').disabled = false;
  Pictures.restore();
  Scan.reset();
  rubHistory.length = 0;
  $('undo').disabled = true;
  $('compare').disabled = $('download').disabled = false;
  setMode(null);
  layout();
  detection++; // stop any reading of the previous image
  status('Drag a box around the text you want, or press "Detect text".');
  show();
}

function layout() {
  if (!canvas.width || wrap.hidden) return;
  const scale = Math.min(1,
    (stage.clientWidth - 40) / canvas.width,
    (stage.clientHeight - 40) / canvas.height);
  wrap.style.width = `${canvas.width * scale}px`;
  wrap.style.height = `${canvas.height * scale}px`;
}
addEventListener('resize', layout);

$('file').onchange = e => { openImage(e.target.files[0]); e.target.value = ''; };
addEventListener('paste', e => {
  const file = [...e.clipboardData.files].find(f => f.type.startsWith('image/'));
  if (file) openImage(file);
});
stage.ondragover = e => { e.preventDefault(); stage.classList.add('drag'); };
stage.ondragleave = () => stage.classList.remove('drag');
stage.ondrop = e => {
  e.preventDefault();
  stage.classList.remove('drag');
  openImage(e.dataTransfer.files[0]);
};

// ---------- text detection ----------

// Several readers work side by side, one per processor core up to four.
const POOL_SIZE = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 1));
let pool = [], poolLang = null;

function readers() {
  const lang = $('lang').value;
  if (poolLang !== lang) {
    for (const r of pool) r.worker.then(w => w.terminate(), () => {});
    poolLang = lang;
    pool = Array.from({ length: POOL_SIZE }, () => {
      const worker = Tesseract.createWorker(lang);
      worker.catch(() => { poolLang = null; }); // retry next time
      return { worker, queue: Promise.resolve() };
    });
  }
  return pool;
}

// A reader handles one job at a time, as its settings belong to that job.
function read(reader, canvas, params) {
  const job = reader.queue.then(async () => {
    const worker = await reader.worker;
    await worker.setParameters(params);
    return (await worker.recognize(canvas, {}, { blocks: true })).data;
  });
  reader.queue = job.catch(() => {});
  return job;
}

/** Read `box` several ways. `onPass` gets the lines found so far. */
async function recognise(box, sparse = false, onPass) {
  // Enlarge small text; shrink large photos, which are slow to read.
  const longest = Math.max(box.w, box.h);
  const scale = Math.min(3, 2000 / longest);
  // Read several ways. Local thresholding catches light text on buttons;
  // no single setting finds everything.
  // "Sparse text" mode (11) finds labels scattered over a design; mode 3 is
  // the normal page layout, which picks up some text that mode 11 skips.
  const settings = [['2', 'none'], ['0', 'none'], ['1', 'invert(1)']];
  if (sparse) settings.push(['1', 'invert(1)', '3'], ['2', 'invert(1)']);
  const all = readers(), lines = [];
  const passes = await Promise.all(settings.map(async ([method, filter, mode], i) => {
    const c = document.createElement('canvas');
    c.width = Math.round(box.w * scale);
    c.height = Math.round(box.h * scale);
    const g = c.getContext('2d');
    g.filter = filter;
    g.drawImage(original, box.x, box.y, box.w, box.h, 0, 0, c.width, c.height);
    const data = await read(all[i % all.length], c, {
      tessedit_pageseg_mode: mode ?? (sparse ? '11' : '6'),
      thresholding_method: method,
    });
    lines.push(...(data.blocks || []).flatMap(b => b.paragraphs).flatMap(p => p.lines));
    onPass?.(lines, scale);
    return { text: data.text.trim(), confidence: data.confidence };
  }));
  const best = passes.reduce((a, b) => (b.text && b.confidence > a.confidence ? b : a));
  return { lines, scale, text: best.text };
}

// Fix two frequent misreadings: the rupee sign and split web addresses.
const tidy = text => {
  const fixed = text.replace(/(^|\s)र\s?(?=\d)/g, '$1₹');
  return /^(www\.|https?:)/i.test(fixed) ? fixed.replace(/\s+/g, '') : fixed;
};

const joinWords = words => words.join(' ')
  .replace(/(?<=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]) (?=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])/gu, '');

// Split a detected line where there is a wide gap (columns, separate labels).
function splitLine(line) {
  const height = line.bbox.y1 - line.bbox.y0;
  const groups = [];
  for (const word of line.words) {
    if (word.confidence < 30 || /^[|¦\s]*$/.test(word.text)) continue;
    const group = groups[groups.length - 1];
    if (group && word.bbox.x0 - group[group.length - 1].bbox.x1 < height * 1.2) group.push(word);
    else groups.push([word]);
  }
  return groups.map(words => ({
    confidence: words.reduce((s, w) => s + w.confidence, 0) / words.length,
    text: tidy(joinWords(words.map(w => w.text))),
    x0: Math.min(...words.map(w => w.bbox.x0)),
    y0: Math.min(...words.map(w => w.bbox.y0)),
    x1: Math.max(...words.map(w => w.bbox.x1)),
    y1: Math.max(...words.map(w => w.bbox.y1)),
  }));
}

const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
// Join pieces of one phrase that were read as separate words.
function mergeNeighbours(list) {
  list.sort((a, b) => a.box.x - b.box.x);
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i].box, b = list[j].box;
      const h = Math.max(a.h, b.h);
      const sameRow = Math.abs(a.y + a.h / 2 - (b.y + b.h / 2)) < h * 0.3 && Math.min(a.h, b.h) > h * 0.6;
      if (!sameRow || b.x - (a.x + a.w) > h * 1.2) continue;
      const y = Math.min(a.y, b.y);
      list[i] = newRegion({
        x: a.x, y,
        w: Math.max(a.x + a.w, b.x + b.w) - a.x,
        h: Math.max(a.y + a.h, b.y + b.h) - y,
      }, joinWords([list[i].oldText, list[j].oldText]));
      list.splice(j--, 1);
    }
  }
}

const newRegion = (box, text) => ({ box, oldText: text, newText: text, edited: false });

// Turn raw reader lines into one region per piece of text.
function toRegions(lines, scale) {
  const score = l => l.confidence + Math.min(l.text.length, 20);
  const candidates = lines.flatMap(splitLine)
    // Lone strokes such as "|" are usually edges of shapes, not text.
    .filter(l => /[\p{L}\p{N}₹$€£%&@#+]/u.test(l.text) && (l.confidence >= 75 ||
      (l.confidence >= 45 && l.text.match(/[\p{L}\p{M}\p{N}]/gu)?.length >= 2)))
    // Prefer confident readings, and whole lines over fragments of them.
    .sort((a, b) => score(b) - score(a))
    .map(l => newRegion({
      x: l.x0 / scale, y: l.y0 / scale,
      w: (l.x1 - l.x0) / scale, h: (l.y1 - l.y0) / scale,
    }, l.text));
  // The passes overlap; keep the most confident reading of each area.
  const found = [];
  for (const c of candidates) if (!found.some(f => overlaps(f.box, c.box))) found.push(c);
  mergeNeighbours(found);
  return found.sort((a, b) => a.box.y - b.box.y || a.box.x - b.box.x);
}

let detection = 0; // newer runs and newer images cancel older ones

async function detect() {
  const run = ++detection;
  status('Reading text…');
  $('detect').disabled = true;
  // Show results after each pass, keeping anything already opened or edited.
  const update = (lines, scale) => {
    if (run !== detection) return;
    const found = toRegions(lines, scale);
    const kept = regions.filter(r => r.edited || r.pending || r.manual || r === selected);
    regions = [...kept, ...found.filter(f => !kept.some(r => overlaps(r.box, f.box)))];
    if (regions.length) status(`Found ${regions.length} so far, still reading…`);
    drawBoxes();
  };
  try {
    await recognise({ x: 0, y: 0, w: original.width, h: original.height }, true, update);
    if (run !== detection) return;
    status(regions.length
      ? `Found ${regions.length} text area(s). Click one to edit.`
      : 'No text found. Drag a box around the text yourself.');
    show();
  } catch (err) {
    if (run !== detection) return;
    console.error(err);
    status('Automatic reading failed (check internet). You can still drag a box around text.');
  } finally {
    if (run === detection) $('detect').disabled = false;
  }
}
$('detect').onclick = detect;

// ---------- editing ----------

function analyseRegion(region) {
  if (region.fresh) return true;
  const grow = region.style?.grow ?? Math.max(2, Math.round(region.box.h * 0.08));
  const info = Engine.analyze(octx, region.box, grow, region.exact ? 0 : undefined);
  if (!info) return false;
  region.info = info;
  region.lib = null;
  region.room = null;
  region.grow = grow;
  region.patch = Engine.erasePatch(octx, info, grow);
  return true;
}

function applyFont(region, { font, weight, italic }) {
  const style = { ...region.style, font, weight, italic };
  if (region.fresh || region.ownSize) {
    region.style = style;
    return;
  }
  const fitted = Engine.fit(ctx, region.oldText || 'Hg', style, region.info.ink);
  if (!fitted) return;
  region.fitted = fitted;
  style.size = Math.round(fitted.size * 10) / 10;
  style.scaleX = region.oldText ? fitted.scaleX : 1;
  style.spacing = 0;
  const letters = [...region.oldText].length;
  if (style.scaleX > 1.15 && letters > 1) {
    style.spacing = Math.round(region.info.ink.w * (1 - 1 / style.scaleX) / (letters - 1) * 4) / 4;
    style.scaleX = 1;
  }
  region.style = style;
}

async function matchFont(region) {
  status('Matching font…');
  const text = region.oldText || 'Hg';
  await loadFonts(text);
  await tick();
  const ranked = region.oldText ? Engine.rankFonts(region.info, text, fontsFor(text)) : [];
  const best = ranked[0] || { font: 'Arial', weight: 400, italic: false };
  const seen = new Set();
  region.suggestions = ranked.filter(r => !seen.has(r.font) && seen.add(r.font)).slice(0, 6);
  applyFont(region, best);
  region.lib = null;
  status(region.oldText
    ? `Closest font: ${best.font}. Pick another below if it looks different.`
    : 'Type the text that is currently in the image, then press "Find matching font again".');
}

async function select(region) {
  if (region && Scan.isOpen()) Scan.toggle(false);
  selected = region;
  show();
  if (!region || region.style) return;
  await prepare(region);
  show();
}

/** Find the letters and the closest font of a region, once. */
async function prepare(region) {
  if (region.style) return;
  if (!region.pending) {
    region.pending = (async () => {
      if (!analyseRegion(region)) {
        regions = regions.filter(r => r !== region);
        if (selected === region) selected = null;
        status('No letters could be separated from the background there.');
        return;
      }
      region.style = {
        color: region.info.color, grow: region.grow, align: 'left',
        dx: 0, dy: 0, angle: 0, blur: 0, stroke: 0, spacing: 0, wordSpace: 0, reuse: true, fit: false,
      };
      await matchFont(region);
      region.style.align = region.exact ? 'left' : guessAlign(region);
    })();
  }
  await region.pending;
}

// ---------- selecting part of a line ----------

/** Horizontal stretches of the words in a region, found from its letters. */
function wordSpans(region) {
  const { oldText, style, info: { area, mask, ink } } = region;
  const runs = [];
  for (let x = 0; x < area.w; x++) {
    let filled = false;
    for (let y = 0; y < area.h && !filled; y++) filled = mask[y * area.w + x] === 1;
    if (!filled) continue;
    const last = runs[runs.length - 1], at = area.x + x;
    if (last && at === last[1]) last[1]++;
    else runs.push([at, at + 1]);
  }
  // The widest gaps are the spaces, as many as the line's text has. Without a
  // usable text, any clearly wide gap counts.
  const gaps = runs.slice(1).map((run, i) => ({ i: i + 1, size: run[0] - runs[i][1] }));
  const words = oldText.split(/\s+/).filter(Boolean);
  const spaces = words.length - 1;
  if (spaces > gaps.length) {
    ctx.font = Engine.fontString(style);
    const line = words.join(' ');
    const scale = ink.w / (ctx.measureText(line).width || 1);
    let before = '';
    return words.map(word => {
      const from = ink.x + ctx.measureText(before).width * scale;
      before += `${word} `;
      return [Math.round(from), Math.round(from + ctx.measureText(word).width * scale)];
    });
  }
  const breaks = new Set((spaces > 0 && spaces <= gaps.length
    ? [...gaps].sort((a, b) => b.size - a.size).slice(0, spaces)
    : gaps.filter(g => g.size > ink.h * 0.28)).map(g => g.i));
  const spans = [];
  runs.forEach((run, i) => {
    if (!i || breaks.has(i)) spans.push([...run]);
    else spans[spans.length - 1][1] = run[1];
  });
  return spans;
}

/**
 * Cut a detected line so that only the words under `drag` are selected. The
 * parts keep the line's font, size and baseline, and may borrow its letters.
 */
async function selectPart(line, drag) {
  if (line.edited) {
    await select(line);
    status('This text is already edited. Press "Restore original text" to select a part of it.');
    return;
  }
  await prepare(line);
  if (!line.style) return;
  const spans = wordSpans(line);
  const from = drag.x, to = drag.x + drag.w;
  const hit = spans.map(([a, b]) => Math.min(b, to) - Math.max(a, from) > Math.min(b - a, drag.w) * 0.35);
  const first = hit.indexOf(true), last = hit.lastIndexOf(true);
  if (first < 0 || (first === 0 && last === spans.length - 1)) return select(line);

  status('Selecting…');
  const donor = line.donor ?? ensureLibrary(line).glyphs;
  const words = line.oldText.split(/\s+/).filter(Boolean);
  const ranges = [[0, first - 1], [first, last], [last + 1, spans.length - 1]].filter(([a, b]) => a <= b);
  const parts = await Promise.all(ranges.map(async ([a, b]) => {
    const box = { x: spans[a][0] - 1, y: line.box.y, w: spans[b][1] - spans[a][0] + 2, h: line.box.h };
    let text = words.slice(a, b + 1).join(' ');
    // Read the part again if the line's words do not match what is seen.
    if (words.length !== spans.length) {
      try {
        text = tidy((await recognise(box)).text.replace(/\s+/g, ' '));
      } catch (err) {
        console.error(err);
      }
    }
    const part = Object.assign(newRegion(box, text), { manual: true, donor, chosen: a === first });
    if (analyseRegion(part)) {
      part.style = { ...line.style, color: part.info.color, dx: 0, dy: 0, align: 'left' };
      part.fitted = { ...line.fitted };
      part.suggestions = line.suggestions;
    }
    return part;
  }));
  if (!regions.includes(line)) return; // another image was opened meanwhile
  regions.splice(regions.indexOf(line), 1, ...parts);
  status('Only the dragged words are selected.');
  await select(parts.find(p => p.chosen));
}

// The line that a drag runs across, if any.
function lineUnder(drag) {
  const shared = ({ box }) =>
    Math.max(0, Math.min(box.x + box.w, drag.x + drag.w) - Math.max(box.x, drag.x)) *
    Math.max(0, Math.min(box.y + box.h, drag.y + Math.max(drag.h, 1)) - Math.max(box.y, drag.y));
  return regions.filter(r => !r.fresh && shared(r) > 0).sort((a, b) => shared(b) - shared(a))[0];
}

// ---------- original letters ----------

function ensureLibrary(region) {
  region.lib ??= Glyphs.library(octx, region.source ?? region);
  return region.lib;
}

function describeSource(region) {
  const note = $('source');
  note.className = '';
  if (region.fresh && !region.source) {
    note.textContent = 'New text: drawn with the selected font.';
    return;
  }
  if (!region.style.reuse) {
    note.textContent = 'Off: all text is drawn with the selected font.';
    return;
  }
  ensureLibrary(region);
  const { missing } = Glyphs.plan(region);
  note.className = missing.length ? 'warn' : '';
  note.textContent = missing.length
    ? `The image has no "${missing.join(' ')}", so the changed words are drawn completely in the closest font. For an exact match, upload the original font file.`
    : 'Every letter comes from the original image.';
}

// ---------- the rest of the line ----------

// Is `b` the next piece of text after `a` on the same line?
const follows = (a, b) => {
  const gap = b.x - (a.x + a.w);
  return Math.abs(a.y + a.h / 2 - (b.y + b.h / 2)) < Math.max(a.h, b.h) * 0.35 &&
    gap > -a.h * 0.3 && gap < a.h * 2.5;
};

/** What is needed to lift a piece of text and put it down somewhere else. */
function movable(region) {
  if (region.slide === undefined) {
    region.slide = null;
    const grow = Math.max(2, Math.round(region.box.h * 0.08));
    const info = Engine.analyze(octx, region.box, grow);
    if (info) {
      const patch = Engine.erasePatch(octx, info, grow);
      const { rgba, w, h } = Glyphs.liftInk(octx, { info, patch });
      const sprite = document.createElement('canvas');
      sprite.width = w;
      sprite.height = h;
      sprite.getContext('2d').putImageData(new ImageData(rgba, w, h), 0, 0);
      region.slide = { info, patch, sprite, right: Engine.room(octx, info, patch).right };
    }
  }
  return region.slide;
}

/** Text that moves along when `region` changes length, nearest first. */
function restOfLine(region) {
  const rest = [];
  let last = region;
  for (const next of [...regions].sort((a, b) => a.box.x - b.box.x)) {
    if (next === region || next.box.x <= last.box.x || !follows(last.box, next.box)) continue;
    const from = movable(last), to = movable(next);
    // A button edge or divider in between means it is not the same line.
    if (!from || !to || from.right < to.info.ink.x - 3) break;
    rest.push(next);
    last = next;
  }
  return rest;
}

// Free space after the last piece of the line.
function spaceAfter(rest) {
  const last = rest[rest.length - 1];
  const { info: { ink }, right } = movable(last);
  let edge = right;
  for (const { box } of regions) {
    if (box.x >= ink.x + ink.w && box.y < ink.y + ink.h && box.y + box.h > ink.y) {
      edge = Math.min(edge, box.x - ink.h * 0.8);
    }
  }
  return Math.max(0, edge - (ink.x + ink.w) - ink.h * 0.25);
}

// ---------- fitting longer text ----------

function roomFor(region) {
  if (!region.room) {
    const { ink } = region.info;
    const room = Engine.room(octx, region.info, region.patch);
    // Stop short of other text on the same row.
    for (const { box } of regions.filter(r => r !== region)) {
      if (box.y > ink.y + ink.h || box.y + box.h < ink.y) continue;
      if (box.x >= ink.x + ink.w) room.right = Math.min(room.right, box.x - ink.h * 0.8);
      if (box.x + box.w <= ink.x) room.left = Math.max(room.left, box.x + box.w + ink.h * 0.8);
    }
    region.room = room;
  }
  return region.room;
}

// Equal space on both sides means centred text; none on the right, right-aligned.
function guessAlign(region) {
  // Part of a longer line: keep the start fixed, so the rest can move along.
  if (restOfLine(region).length || regions.some(r => r !== region && follows(r.box, region.box))) return 'left';
  const { ink } = region.info, { left, right } = roomFor(region);
  const before = ink.x - left, after = right - (ink.x + ink.w);
  if (before > 2 && after > 2 && Math.abs(before - after) <= Math.max(4, (before + after) * 0.15)) return 'center';
  if (after < ink.h && before > after * 4) return 'right';
  return 'left';
}

const newWidth = region => (region.style.reuse
  ? Glyphs.layout(ctx, region).width
  : Engine.textWidth(ctx, region));

// How much the text must shrink to fit: 1 = it fits at full size.
function shrinkFor(region) {
  const { style, info: { ink } } = region;
  const width = newWidth(region);
  const rest = style.align === 'left' ? restOfLine(region) : [];
  // The rest of the line moves along, so only the space after it matters.
  if (rest.length) return Math.min(1, (ink.w + spaceAfter(rest) + 2) / (width || 1));
  const { left, right } = roomFor(region);
  const margin = ink.h * 0.25;
  const centre = ink.x + ink.w / 2;
  const space = {
    left: right - ink.x - (right === canvas.width ? Math.max(margin, Math.min(ink.x, ink.h)) : margin),
    right: ink.x + ink.w - left - margin,
    center: 2 * Math.min(centre - left, right - centre) - margin * 2,
  }[style.align];
  // The original width always fits.
  return Math.min(1, Math.max(space, ink.w + 2) / (width || 1));
}

const NUMBERS = ['size', 'dx', 'dy', 'angle', 'blur', 'stroke', 'spacing', 'wordSpace', 'grow'];

function fillPanel() {
  const r = selected;
  const ready = r && r.style && r.fitted;
  $('panel').hidden = !ready || Scan.isOpen();
  if (!ready) return;
  const set = (id, value) => { if (document.activeElement !== $(id)) $(id).value = value; };
  set('newText', r.newText);
  set('oldText', r.oldText);
  set('font', r.style.font);
  set('weight', r.style.weight);
  set('color', r.style.color);
  set('align', r.style.align);
  set('scaleX', Math.round(r.style.scaleX * 100));
  NUMBERS.forEach(id => set(id, r.style[id]));
  $('italic').checked = r.style.italic;
  $('reuse').checked = r.style.reuse;
  $('fitText').checked = r.style.fit;
  describeSource(r);
  const shrink = r.edited && r.shrink < 0.995 ? Math.round(r.shrink * 100) : null;
  const over = r.edited && !r.style.fit && r.fitRatio < 0.995;
  $('fitNote').textContent = shrink ? `Shrunk to ${shrink}% so it fits the space.`
    : over ? 'Longer than the space. Tick "Shrink long text" if it overlaps or gets cut off.' : '';
  $('suggestions').replaceChildren(...(r.suggestions || []).map(s => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = s.font;
    b.style.fontFamily = `"${s.font}"`;
    b.onclick = () => { applyFont(r, s); r.style.reuse = false; r.edited = true; show(); };
    return b;
  }));
}

function edit(change) {
  if (!selected?.style) return;
  change(selected);
  selected.edited = true;
  show();
}

// Keep bold letters bold while text is typed or removed around them.
function moveBold(bold, before, after) {
  let head = 0, tail = 0;
  const most = Math.min(before.length, after.length);
  while (head < most && before[head] === after[head]) head++;
  while (tail < most - head && before[before.length - 1 - tail] === after[after.length - 1 - tail]) tail++;
  // Typing inside or right after a bold word continues in bold.
  const typed = !!bold[head - 1] && after[head] !== ' ';
  return [...after].length ? Array.from({ length: after.length }, (_, i) =>
    (i < head ? !!bold[i] : i >= after.length - tail ? !!bold[i - after.length + before.length] : typed)) : [];
}

// Bold, or not bold again, whatever is selected in "New text" (all if nothing is).
function toggleBold() {
  const box = $('newText');
  let from = box.selectionStart, to = box.selectionEnd;
  if (from === to) { from = 0; to = box.value.length; }
  edit(r => {
    const bold = Array.from({ length: r.newText.length }, (_, i) => !!r.bold?.[i]);
    const on = !bold.slice(from, to).every(Boolean);
    bold.fill(on, from, to);
    r.bold = bold;
    document.fonts.load(Engine.fontString(Engine.heavier(r.style)), r.newText).then(show, () => {});
  });
}
$('bold').onmousedown = e => e.preventDefault(); // keep the text selected
$('bold').onclick = toggleBold;
$('newText').onkeydown = e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') { e.preventDefault(); toggleBold(); }
};

$('newText').oninput = e => {
  edit(r => {
    if (r.bold) r.bold = moveBold(r.bold, r.newText, e.target.value);
    r.newText = e.target.value;
  });
  if (selected?.style) document.fonts.load(Engine.fontString(selected.style), e.target.value).then(show, () => {});
};
$('oldText').oninput = e => {
  if (!selected) return;
  selected.oldText = e.target.value;
  selected.lib = null;
  show();
};
$('reuse').onchange = e => edit(r => { r.style.reuse = e.target.checked; });
$('fitText').onchange = e => edit(r => { r.style.fit = e.target.checked; });
$('match').onclick = async () => {
  const r = selected;
  if (!r?.style) return;
  await matchFont(r);
  if (!r.edited && r.newText === '') r.newText = r.oldText;
  show();
};
// Web fonts arrive later: draw again once the chosen face is here.
const loadFace = () => selected?.style &&
  document.fonts.load(Engine.fontString(selected.style), selected.newText || 'Hg').then(show, () => {});
$('font').onchange = e => edit(r => {
  const old = e.target.value === '@oldface';
  applyFont(r, old ? { ...r.style, font: OLD_FACE, weight: 400, italic: true } : { ...r.style, font: e.target.value });
  r.style.reuse = false;
  if (old) e.target.blur(); // so the list and the Italic box show what was applied
});
$('weight').onchange = e => edit(r => { r.style.weight = Number(e.target.value); r.style.reuse = false; });
$('italic').onchange = e => edit(r => { r.style.italic = e.target.checked; r.style.reuse = false; });
for (const id of ['font', 'weight', 'italic']) $(id).addEventListener('change', loadFace);
$('color').oninput = e => edit(r => { r.style.color = e.target.value; });
$('align').onchange = e => edit(r => { r.style.align = e.target.value; });
$('scaleX').oninput = e => {
  if (e.target.value > 0) edit(r => { r.style.scaleX = e.target.value / 100; });
};
NUMBERS.forEach(id => {
  $(id).oninput = e => {
    const value = Number(e.target.value);
    if (e.target.value === '' || Number.isNaN(value) || (id === 'size' && value <= 0)) return;
    edit(r => {
      r.style[id] = value;
      if (id === 'size') r.ownSize = true;
      if (id === 'stroke' && value > 0) r.style.reuse = false;
      if (id === 'grow') analyseRegion(r);
    });
  };
});
// ---------- copy ----------

/** A second, movable copy with the same look. Nothing under it is erased. */
function duplicate(region) {
  if (!region?.style || !regions.includes(region)) return;
  const step = Math.round(region.box.h * 1.4);
  const top = region.box.y + region.style.dy;
  const patch = document.createElement('canvas'); // empty: erases nothing
  const copy = {
    ...region, patch, pending: null, slide: undefined, manual: true, fresh: true, edited: true,
    box: { ...region.box }, info: { ...region.info }, fitted: { ...region.fitted },
    bold: region.bold && [...region.bold],
    source: region.fresh ? region.source : region,
    style: { ...region.style, dy: region.style.dy + (top + step + region.box.h <= canvas.height ? step : -step) },
  };
  regions.push(copy);
  selected = copy;
  show();
  status('Copied. Drag "✥ Move" to place the copy.');
}
$('copy').onclick = () => duplicate(selected);

// ⌘C / Ctrl+C remembers the selected text, ⌘V / Ctrl+V puts a copy of it.
let copied = null;
const typing = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
addEventListener('copy', e => {
  if (typing() || !selected?.style || String(getSelection())) return;
  copied = selected;
  e.clipboardData.setData('text/plain', selected.newText);
  e.preventDefault();
});
addEventListener('paste', e => {
  if (!typing() && copied && !e.clipboardData.files.length) duplicate(copied);
});

// Leaves only the rebuilt background where the text was.
$('erase').onclick = () => {
  edit(r => { r.newText = ''; r.bold = null; r.style.dx = r.style.dy = 0; });
  status('Text erased. "Restore original text" brings it back.');
};
$('restore').onclick = () => {
  if (!selected) return;
  if (selected.source) { // restoring a copy removes it
    regions = regions.filter(r => r !== selected);
    selected = null;
    return show();
  }
  selected.edited = false;
  selected.newText = selected.oldText;
  selected.bold = null;
  selected.style.dx = selected.style.dy = selected.style.wordSpace = 0;
  show();
};

// ---------- drawing ----------

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(original, 0, 0);
  Scan.refresh(); // the color layer follows whatever is drawn here
  if (showOriginal) return;
  const edited = regions.filter(r => r.edited && r.patch);
  regions.forEach(r => { r.push = 0; });
  edited.forEach(r => {
    if (r.style.reuse) ensureLibrary(r);
    r.fitRatio = r.fresh ? 1 : shrinkFor(r);
    r.shrink = r.style.fit ? r.fitRatio : 1;
    // Moving or erasing text leaves the rest of the line where it is.
    if (r.fresh || r.style.align !== 'left' || !r.newText.trim() || (r.newText === r.oldText && !r.bold?.some(Boolean))) return;
    const rest = restOfLine(r);
    if (!rest.length) return;
    // How much longer (or shorter) the text became.
    const change = Math.round(newWidth(r) * r.shrink - r.info.ink.w);
    if (Math.abs(change) > 1) rest.forEach(next => { next.push += change; });
  });
  // Untouched regions keep their original pixels. Erase everything that changes
  // or moves before drawing, so nothing is wiped after it has been placed.
  const moved = regions.filter(r => r.push && !(r.edited && r.patch));
  edited.forEach(r => ctx.drawImage(r.patch, r.info.area.x, r.info.area.y));
  moved.forEach(r => ctx.drawImage(r.slide.patch, r.slide.info.area.x, r.slide.info.area.y));
  moved.forEach(r => ctx.drawImage(r.slide.sprite, r.slide.info.area.x + r.push, r.slide.info.area.y));
  const write = r => {
    const { dx } = r.style;
    r.style.dx += r.push;
    if (r.style.reuse) Glyphs.draw(ctx, r);
    else Engine.drawText(ctx, r);
    r.style.dx = dx;
  };
  // Text from the image goes under added pictures, newly added text over them.
  edited.filter(r => !r.fresh).forEach(write);
  Pictures.draw(ctx);
  edited.filter(r => r.fresh).forEach(write);
}

const place = (el, b) => Object.assign(el.style, {
  left: `${b.x / canvas.width * 100}%`,
  top: `${b.y / canvas.height * 100}%`,
  width: `${b.w / canvas.width * 100}%`,
  height: `${b.h / canvas.height * 100}%`,
});

function drawBoxes() {
  const dragging = overlay.querySelectorAll('.drawing');
  const outlines = regions.map((r, i) => {
    const el = document.createElement('div');
    el.className = 'box' + (r === selected ? ' selected' : '');
    el.dataset.index = i;
    el.title = r.newText;
    const moved = r.edited && r.style;
    const x = r.box.x + (r.push || 0) + (moved ? r.style.dx : 0);
    place(el, { ...r.box, x, y: r.box.y + (moved ? r.style.dy : 0) });
    if (r === selected && r.style) {
      const handle = document.createElement('span');
      handle.className = 'handle';
      handle.dataset.index = i;
      handle.textContent = '✥ Move';
      el.append(handle);
    }
    return el;
  });
  overlay.replaceChildren(
    ...outlines.filter((_, i) => !regions[i].fresh), ...Pictures.boxes(),
    ...outlines.filter((_, i) => regions[i].fresh), ...dragging);
}

function show() {
  render();
  drawBoxes();
  fillPanel();
  Pictures.sync();
}

// ---------- own selection and new text ----------

let mode = null; // 'pick': select exactly the dragged area; 'add': new text there; 'rubber'

function setMode(next) {
  if (next && Scan.isOpen()) Scan.toggle(false);
  mode = next;
  $('pick').classList.toggle('on', mode === 'pick');
  $('add').classList.toggle('on', mode === 'add');
  $('rubber').classList.toggle('on', mode === 'rubber');
  overlay.classList.toggle('rubbing', mode === 'rubber');
  $('brushLabel').hidden = $('keepLabel').hidden = mode !== 'rubber';
  if (mode) status({
    pick: 'Drag a box around exactly what you want.',
    add: 'Click or drag where the new text should go.',
    rubber: 'Rub over anything to remove it. Press "Rubber" again when done.',
  }[mode]);
}
$('pick').onclick = () => setMode(mode === 'pick' ? null : 'pick');
$('add').onclick = () => setMode(mode === 'add' ? null : 'add');

/** A box with its own text: nothing is erased, and the user chooses the look. */
function addText(box) {
  const data = octx.getImageData(box.x, box.y, Math.max(1, box.w), Math.max(1, box.h)).data;
  let light = 0;
  for (let i = 0; i < data.length; i += 4) light += data[i] * 0.3 + data[i + 1] * 0.6 + data[i + 2] * 0.1;
  const color = light / (data.length / 4) > 128 ? '#000000' : '#ffffff';
  const region = Object.assign(newRegion(box, ''), { manual: true, fresh: true });
  region.info = { area: { ...box }, ink: { ...box }, color };
  region.patch = document.createElement('canvas');
  region.style = {
    font: 'Arial', weight: 400, italic: false, color, grow: 2, align: 'left',
    dx: 0, dy: 0, angle: 0, blur: 0, stroke: 0, spacing: 0, wordSpace: 0, reuse: false, fit: false,
  };
  region.fitted = Engine.fit(ctx, 'Hg', region.style, box);
  region.style.size = Math.round(region.fitted.size);
  region.style.scaleX = 1;
  regions.push(region);
  selected = region;
  show();
  status('Type your text. Choose font, size and color in the side panel.');
  $('newText').focus();
}

/** Use exactly the dragged area, replacing any detected boxes inside it. */
function pickArea(box) {
  const covered = ({ box: b }) =>
    Math.max(0, Math.min(b.x + b.w, box.x + box.w) - Math.max(b.x, box.x)) *
    Math.max(0, Math.min(b.y + b.h, box.y + box.h) - Math.max(b.y, box.y)) / (b.w * b.h);
  regions = regions.filter(r => r.edited || covered(r) < 0.6);
  addBox(box, true);
}

// ---------- rubber ----------

const rubHistory = []; // the image and boxes before each rub, for undo

$('rubber').onclick = () => {
  selected = null;
  setMode(mode === 'rubber' ? null : 'rubber');
  show();
};

/** Remove everything under the stroke and rebuild the background there. */
function rub(points, size) {
  detection++; // a reading still running would bring erased text back
  $('detect').disabled = false;
  render(); // without the preview stroke
  const before = document.createElement('canvas');
  before.width = original.width;
  before.height = original.height;
  before.getContext('2d').drawImage(original, 0, 0);
  rubHistory.push({ image: before, regions: regions.map(r => ({ ...r, style: r.style && { ...r.style } })), pictures: Pictures.snapshot() });
  if (rubHistory.length > 15) rubHistory.shift();
  $('undo').disabled = false;

  // Edits become part of the image, so the rubber removes exactly what is seen.
  octx.clearRect(0, 0, original.width, original.height);
  octx.drawImage(canvas, 0, 0);

  const pad = Math.ceil(size / 2) + 60; // surroundings to copy from
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const x = Math.max(0, Math.floor(Math.min(...xs) - pad));
  const y = Math.max(0, Math.floor(Math.min(...ys) - pad));
  const w = Math.min(original.width, Math.ceil(Math.max(...xs) + pad)) - x;
  const h = Math.min(original.height, Math.ceil(Math.max(...ys) + pad)) - y;
  const shape = document.createElement('canvas');
  shape.width = w;
  shape.height = h;
  const g = shape.getContext('2d', { willReadFrequently: true });
  g.translate(-x, -y);
  stroke(g, points, size, '#000');
  const alpha = g.getImageData(0, 0, w, h).data;
  const mask = Uint8Array.from({ length: w * h }, (_, i) => (alpha[i * 4 + 3] > 20 ? 1 : 0));
  if ($('keepBg').checked) keepBackground(mask, { x, y, w, h }, points, size);
  octx.drawImage(Engine.inpaint(octx, { x, y, w, h }, mask), x, y);

  const touched = ({ box }) => points.some(p =>
    p.x > box.x - size / 2 && p.x < box.x + box.w + size / 2 &&
    p.y > box.y - size / 2 && p.y < box.y + box.h + size / 2);
  Pictures.restore(); // merged into the image above
  regions = regions.filter(r => !r.edited && !r.push && !touched(r));
  regions.forEach(r => { delete r.slide; r.room = null; });
  show();
}

/** Narrow the rubbed pixels down to text and marks, leaving the background. */
function keepBackground(mask, area, points, size) {
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const info = Engine.analyze(octx, {
    x: Math.min(...xs) - size / 2, y: Math.min(...ys) - size / 2,
    w: Math.max(...xs) - Math.min(...xs) + size, h: Math.max(...ys) - Math.min(...ys) + size,
  }, 2, 0);
  if (!info) return;
  const marks = mask.map((on, i) => {
    const x = area.x + i % area.w - info.area.x, y = area.y + ((i / area.w) | 0) - info.area.y;
    return on && x >= 0 && y >= 0 && x < info.area.w && y < info.area.h && info.mask[y * info.area.w + x] ? 1 : 0;
  });
  // Nothing stands out (the middle of a large shape): rub the whole stroke.
  if (marks.some(Boolean)) mask.set(marks);
}

function stroke(g, points, size, color) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = size;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(points[0].x, points[0].y);
  for (const p of points) g.lineTo(p.x, p.y);
  g.stroke();
  g.restore();
}

function startRub(e) {
  const size = Number($('brush').value) * canvas.width / overlay.getBoundingClientRect().width;
  const points = [point(e)];
  const preview = () => { render(); stroke(ctx, points, size, 'rgba(255, 176, 32, .5)'); };
  const move = ev => { points.push(point(ev)); preview(); };
  const up = () => {
    removeEventListener('pointermove', move);
    removeEventListener('pointerup', up);
    removeEventListener('pointercancel', up);
    rub(points, size);
  };
  addEventListener('pointermove', move);
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  preview();
}

$('undo').onclick = () => {
  const last = rubHistory.pop();
  if (!last) return;
  detection++;
  $('detect').disabled = false;
  original.width = canvas.width = last.image.width;
  original.height = canvas.height = last.image.height;
  octx.drawImage(last.image, 0, 0);
  layout();
  regions = last.regions;
  Pictures.restore(last.pictures);
  selected = null;
  $('undo').disabled = !rubHistory.length;
  show();
};

// ---------- mouse: select, move, or draw a new box ----------

function point(e) {
  const rect = overlay.getBoundingClientRect();
  const clamp = (v, max) => Math.max(0, Math.min(max, v));
  return {
    x: clamp((e.clientX - rect.left) * canvas.width / rect.width, canvas.width),
    y: clamp((e.clientY - rect.top) * canvas.height / rect.height, canvas.height),
  };
}

overlay.onpointerdown = e => {
  if (e.button !== 0) return;
  if (mode === 'rubber') return startRub(e);
  if (!mode && e.target.dataset.picture) return Pictures.press(e);
  Pictures.deselect();
  const start = point(e);
  const own = e.target.classList.contains('handle') ? null : mode;
  const region = own ? undefined : regions[e.target.dataset.index];
  let drag;
  // The handle (or Option/Alt-drag) moves the text; a plain drag selects words.
  if (region && (e.altKey || e.target.classList.contains('handle'))) {
    if (region !== selected) { select(region); return; }
    if (!region.style) return;
    const { dx, dy } = region.style;
    drag = p => {
      region.style.dx = Math.round(dx + p.x - start.x);
      region.style.dy = Math.round(dy + p.y - start.y);
      region.edited = true;
      show();
    };
  } else {
    const ghost = document.createElement('div');
    ghost.className = 'drawing';
    overlay.appendChild(ghost);
    let box = null;
    drag = p => {
      box = {
        x: Math.min(p.x, start.x), y: Math.min(p.y, start.y),
        w: Math.abs(p.x - start.x), h: Math.abs(p.y - start.y),
      };
      place(ghost, box);
    };
    drag.done = () => {
      ghost.remove();
      if (own) setMode(null);
      if (own === 'add') {
        const h = Math.max(16, canvas.height * 0.05);
        return addText(box && box.w > 6 && box.h > 6 ? box
          : { x: start.x, y: Math.max(0, start.y - h / 2), w: Math.min(h * 6, canvas.width - start.x), h });
      }
      if (own === 'pick') return void (box && box.w > 6 && box.h > 6 && pickArea(box));
      if (!box || box.w <= 6) return void select(region ?? null); // a click
      const line = lineUnder(box);
      if (line) selectPart(line, box);
      else if (box.h > 6) addBox(box);
    };
  }
  const move = ev => drag(point(ev));
  const up = () => {
    removeEventListener('pointermove', move);
    removeEventListener('pointerup', up);
    removeEventListener('pointercancel', up);
    drag.done?.();
  };
  addEventListener('pointermove', move);
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
};

overlay.ondblclick = e => {
  if (mode || e.target.classList.contains('handle')) return;
  const word = { ...point(e), w: 1, h: 1 };
  const line = lineUnder(word);
  if (line) selectPart(line, word);
};

async function addBox(box, exact = false) {
  status('Reading the selected area…');
  let text = '';
  try {
    text = tidy((await recognise(box)).text.replace(/\s+/g, ' '));
  } catch (err) {
    console.error(err);
  }
  if (!Engine.analyze(octx, box, 2)) return addText(box);
  const region = Object.assign(newRegion(box, text), { manual: true, exact });
  regions.push(region);
  await select(region);
}

addEventListener('keydown', e => {
  if (!selected?.style || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  const step = e.shiftKey ? 10 : 1;
  const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
  if (!d) return;
  e.preventDefault();
  edit(r => { r.style.dx += d[0]; r.style.dy += d[1]; });
});

// ---------- deselect ----------

// Lets go of the selected text or image; the edits stay as they are.
function deselect() {
  setMode(null);
  selected = null;
  Pictures.deselect();
  document.activeElement.blur();
  show();
}
document.querySelectorAll('.deselect').forEach(b => { b.onclick = deselect; });
addEventListener('keydown', e => {
  if (e.key === 'Escape' && canvas.width && !wrap.hidden) deselect();
});

// ---------- compare & download ----------

const compare = on => { showOriginal = on; render(); };
$('compare').onpointerdown = () => compare(true);
['pointerup', 'pointerleave', 'pointercancel'].forEach(t =>
  $('compare').addEventListener(t, () => compare(false)));

$('download').onclick = () => {
  compare(false);
  Scan.output().toBlob(blob => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'edited-image.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'image/png');
};

// ---------- get the reader ready before the first image ----------

if (window.Tesseract) readers();
