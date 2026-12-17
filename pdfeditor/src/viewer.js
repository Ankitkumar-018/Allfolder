// Pages, thumbnails, and every on-page interaction.
import { call } from './client.js';
import { state, mutate, checkpoint, newId } from './state.js';
import { h, busy, toast, drag } from './ui.js';
import { FAMILIES, fontPath } from './engine/fonts.js';
import { fontUrls } from './assets.js';
import { newTextWidth } from './engine/layout.js';

export const view = {
  tool: 'text',
  zoom: 1.35, // CSS pixels per PDF point
  selected: null, // object id
  pending: null, // image waiting to be clicked into place
  colors: { whiteout: '#ffffff', highlight: '#ffe600', underline: '#e02020', strike: '#e02020', rect: '#e02020', ellipse: '#e02020', draw: '#10246b' },
  onToolDone: () => {},
};

const container = () => document.querySelector('#pages');
const thumbs = () => document.querySelector('#thumbs');
let editor = null; // the open inline editor: { commit, cancel }

// ------------------------------------------------------------------ fonts

const loaded = new Set();
/** CSS family showing the same file that will be embedded on save. */
function cssFont(family, bold, italic) {
  const name = `pe-${family}-${bold ? 'b' : 'r'}${italic ? 'i' : ''}`;
  if (!loaded.has(name)) {
    loaded.add(name);
    // These metrics put the baseline exactly where the engine writes it.
    document.fonts.add(new FontFace(name, `url(${fontUrls[fontPath(family, bold, italic)]})`, {
      ascentOverride: '90%', descentOverride: '30%', lineGapOverride: '0%',
    }));
  }
  return `"${name}"`;
}

function styleText(el, o) {
  Object.assign(el.style, {
    fontFamily: cssFont(o.family, o.bold, o.italic),
    fontSize: `${o.size * view.zoom}px`,
    color: o.color,
  });
}

// ------------------------------------------------------------------ pages

const observer = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && paint(e.target)),
  { root: null, rootMargin: '600px' },
);

const urls = new Map(); // pageId -> { version, scale, url }

async function pageImage(index, scale, key) {
  const cached = urls.get(key);
  if (cached && cached.version === state.version && cached.scale === scale) return cached.url;
  const png = await call('render', index, scale);
  if (cached) URL.revokeObjectURL(cached.url);
  const url = URL.createObjectURL(new Blob([png], { type: 'image/png' }));
  urls.set(key, { version: state.version, scale, url });
  return url;
}

const indexOf = (pageId) => state.pages.findIndex((p) => p.id === pageId);

async function paint(el) {
  const index = indexOf(el.dataset.page);
  const stamp = `${state.version}:${view.zoom}`;
  if (index < 0 || el.dataset.painted === stamp) return;
  el.dataset.painted = stamp;
  try {
    const img = el.querySelector('img');
    img.src = await pageImage(index, view.zoom * Math.min(devicePixelRatio, 2), el.dataset.page);
    await img.decode().catch(() => {});
    await paintContentLayer(el);
  } catch (err) {
    delete el.dataset.painted;
    toast(err.message, 'error');
  }
}

/** Text hit-boxes or form inputs, depending on the tool. */
async function paintContentLayer(el) {
  const layer = el.querySelector('.content');
  const index = indexOf(el.dataset.page);
  const z = view.zoom;
  const place = (x, y, w, hgt) => `left:${x * z}px;top:${y * z}px;width:${w * z}px;height:${hgt * z}px`;
  const tool = view.tool;
  if (tool === 'text') {
    const blocks = await call('textBlocks', index);
    if (view.tool !== tool) return;
    layer.replaceChildren(...blocks.map((block) => h('div', {
      class: 'run', title: 'Click to edit',
      style: place(block.x0, block.top, block.x1 - block.x0, block.bottom - block.top),
      onpointerdown: (e) => e.stopPropagation(),
      onclick: (e) => editBlock(el, block, e),
    })));
  } else if (tool === 'forms') {
    const fields = await call('fields', index);
    if (view.tool !== tool) return;
    layer.replaceChildren(...fields.map((f) => formInput(index, f, place)));
  } else layer.replaceChildren();
}

function formInput(index, field, place) {
  const [x0, y0, x1, y1] = field.rect;
  const set = (value) => busy(mutate('setField', [index, field.id, value])).catch((e) => toast(e.message, 'error'));
  const common = { class: 'field', disabled: field.readonly, title: field.name, style: place(x0, y0, x1 - x0, y1 - y0), onpointerdown: (e) => e.stopPropagation() };
  if (field.type === 'checkbox' || field.type === 'radiobutton') {
    return h('input', { ...common, type: 'checkbox', checked: field.value !== 'Off' && field.value !== '', onchange: () => set() });
  }
  if (field.options.length) {
    const select = h('select', { ...common, onchange: () => set(select.value) }, ...field.options.map((o) => h('option', { value: o }, o)));
    select.value = field.value;
    return select;
  }
  const input = h(field.multiline ? 'textarea' : 'input', { ...common, value: field.value, onchange: () => set(input.value) });
  return input;
}

export function renderPages() {
  editor = null;
  const root = container();
  const existing = new Map([...root.children].map((el) => [el.dataset.page, el]));
  const z = view.zoom;
  const list = state.pages.map((page) => {
    let el = existing.get(page.id);
    if (!el) {
      el = h('div', { class: 'page' }, h('img', { alt: '', draggable: false }), h('div', { class: 'content' }), h('div', { class: 'objects' }));
      el.dataset.page = page.id;
      el.addEventListener('pointerdown', (e) => pagePointerDown(el, e));
    }
    el.style.width = `${page.width * z}px`;
    el.style.height = `${page.height * z}px`;
    return el;
  });
  root.replaceChildren(...list);
  root.dataset.tool = view.tool;
  observer.disconnect();
  list.forEach((el) => {
    el.querySelectorAll('.editor, .textbar').forEach((n) => n.remove());
    // Hit-boxes from an older zoom or version would sit in the wrong place.
    if (el.dataset.painted !== `${state.version}:${z}`) el.querySelector('.content').replaceChildren();
    renderObjects(el);
    observer.observe(el);
  });
}

export function setTool(tool) {
  view.tool = tool;
  view.selected = null;
  container().querySelectorAll('.page').forEach((el) => delete el.dataset.painted);
  renderPages();
}

// ------------------------------------------------------------------ thumbnails

export function renderThumbs() {
  const ids = () => state.pages.map((p) => p.id);
  const act = (promise) => busy(promise).catch((e) => toast(e.message, 'error'));

  const rotate = async (i, degrees) => {
    const page = state.pages[i];
    const own = state.objects.filter((o) => o.pageId === page.id);
    // Added objects become part of the page so they turn with it.
    if (own.length) {
      await mutate('stamp', [i, own]);
      state.objects = state.objects.filter((o) => o.pageId !== page.id);
    }
    await mutate('rotatePage', [i, degrees]);
  };
  const move = (from, to) => {
    const order = ids();
    order.splice(to, 0, ...order.splice(from, 1));
    return mutate('movePage', [from, to], order);
  };

  thumbs().replaceChildren(...state.pages.map((page, i) => {
    const img = h('img', { alt: `Page ${i + 1}`, style: `aspect-ratio:${page.width}/${page.height}` });
    pageImage(i, 130 / page.width, `t-${page.id}`).then((url) => (img.src = url)).catch(() => {});
    const button = (label, title, onclick, disabled = false) => h('button', { class: 'icon', title, disabled, onclick: () => act(onclick()) }, label);
    return h('li', {},
      h('button', { class: 'thumb', onclick: () => container().children[i].scrollIntoView({ behavior: 'smooth' }) }, img),
      h('div', { class: 'thumb-tools' },
        h('span', {}, String(i + 1)),
        button('↺', 'Rotate left', () => rotate(i, -90)),
        button('↻', 'Rotate right', () => rotate(i, 90)),
        button('↑', 'Move up', () => move(i, i - 1), i === 0),
        button('↓', 'Move down', () => move(i, i + 1), i === state.pages.length - 1),
        button('＋', 'Insert blank page after', () => {
          const order = ids();
          order.splice(i + 1, 0, newId());
          return mutate('insertBlank', [i + 1], order);
        }),
        button('🗑', 'Delete page', () => mutate('deletePage', [i], ids().filter((_, j) => j !== i)), state.pages.length === 1),
      ),
    );
  }));
}

// ------------------------------------------------------------------ editing existing text

/** Background colour just left of / above a run, so the editor can hide the original. */
function sampleBackground(el, run) {
  const img = el.querySelector('img');
  const scale = img.naturalWidth / state.pages[indexOf(el.dataset.page)].width;
  const canvas = h('canvas', { width: 1, height: 1 });
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, Math.max(0, (run.x0 - 2) * scale), Math.max(0, (run.top + 1) * scale), 1, 1, 0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `rgb(${r},${g},${b})`;
}

function textControls(style, { original, onChange }) {
  const family = h('select', { title: 'Font' },
    original ? h('option', { value: '' }, `Original: ${original}`) : null,
    ...Object.entries(FAMILIES).map(([value, f]) => h('option', { value }, f.label)),
  );
  family.value = original ? '' : style.family;
  const size = h('input', { type: 'number', min: 4, max: 200, step: 0.5, value: Math.round(style.size * 10) / 10, title: 'Size' });
  const color = h('input', { type: 'color', value: style.color, title: 'Colour' });
  const toggle = (key, label, title) => {
    const b = h('button', { class: `icon ${style[key] ? 'on' : ''}`, title, onclick: () => { const on = !style[key]; b.classList.toggle('on', on); onChange({ [key]: on }); } }, label);
    return b;
  };
  family.onchange = () => onChange({ family: family.value || null });
  size.oninput = () => Number(size.value) >= 1 && onChange({ size: Number(size.value) });
  color.oninput = () => onChange({ color: color.value });
  return [family, size, toggle('bold', 'B', 'Bold'), toggle('italic', 'I', 'Italic'), color];
}

/** The edited DOM back as [{ run, style, text }]; `style` holds what was changed on just that text. */
function readSpans(box, fallbackRun) {
  const spans = [];
  let run = fallbackRun;
  let style = '{}';
  const push = (text) => {
    const last = spans.at(-1);
    if (last?.run === run && JSON.stringify(last.style) === style) last.text += text;
    else spans.push({ run, style: JSON.parse(style), text });
  };
  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return push(node.data);
    if (node.nodeName === 'BR') return push('\n');
    if (node.nodeName === 'DIV' && node !== box && spans.length) push('\n');
    if (node.dataset?.run !== undefined) {
      run = Number(node.dataset.run);
      style = node.dataset.style || '{}';
    }
    node.childNodes.forEach(walk);
  };
  walk(box);
  return spans;
}

const makeSpan = ({ run, style, text }) => {
  const span = h('span', { textContent: text });
  span.dataset.run = run;
  span.dataset.style = JSON.stringify(style || {});
  return span;
};

/** Characters in front of a DOM position, counted the way readSpans reads them. */
function textOffset(box, node, offset) {
  const range = document.createRange();
  range.setStart(box, 0);
  range.setEnd(node, offset);
  const copy = h('div', {}, range.cloneContents());
  return readSpans(copy, 0).reduce((n, s) => n + s.text.length, 0);
}

/** Select characters start..end in a box holding one text node per span. */
function selectText(box, start, end) {
  const point = (at) => {
    for (const span of box.children) {
      if (at <= span.textContent.length) return [span.firstChild, at];
      at -= span.textContent.length;
    }
    return [box, box.childNodes.length];
  };
  getSelection().setBaseAndExtent(...point(start), ...point(end));
}

/** Cut spans at `start` and `end`; `inside` marks the pieces between them. */
function splitSpans(spans, start, end) {
  let at = 0;
  return spans.flatMap((s) => {
    const cut = (n) => Math.max(0, Math.min(s.text.length, n - at));
    const [a, b] = [cut(start), cut(end)];
    at += s.text.length;
    return [[0, a], [a, b], [b, s.text.length]]
      .map(([from, to], i) => ({ ...s, text: s.text.slice(from, to), inside: i === 1 }))
      .filter((piece) => piece.text);
  });
}

function editBlock(el, block, click) {
  if (editor) return editor.commit();
  const z = view.zoom;
  const first = block.runs[0];
  const byId = new Map(block.runs.map((r) => [r.id, r]));
  const names = [...new Set(block.runs.map((r) => r.fontName.replace(/^[A-Z]{6}\+/, '')))];
  // What the toolbar shows: the style of the selection, or of the whole block.
  const style = { family: first.family, size: block.size, bold: first.bold, italic: first.italic, color: first.color };
  const overrides = {}; // changes made to the whole block
  let selection = null; // { start, end } of the selected characters
  let dx = 0, dy = 0;

  const box = h('div', { class: 'editor paragraph', contentEditable: 'plaintext-only', spellcheck: false },
    ...block.spans.map(makeSpan));
  const background = sampleBackground(el, block);
  box.style.background = background;
  // The original stays covered at its old spot even while the new text is dragged.
  const cover = h('div', { class: 'editor cover', style: `left:${block.x0 * z}px;top:${block.top * z}px;width:${(block.x1 - block.x0) * z}px;height:${(block.bottom - block.top) * z}px;background:${background}` });

  const effective = (span) => {
    const run = byId.get(span.run);
    const pick = { ...overrides, ...span.style };
    return {
      family: pick.family ?? run.family,
      bold: pick.bold ?? run.bold,
      italic: pick.italic ?? run.italic,
      color: pick.color ?? run.color,
      size: span.style.size ?? run.size * (overrides.size ? overrides.size / block.size : 1),
    };
  };

  const apply = () => {
    for (const span of box.querySelectorAll('span')) {
      styleText(span, effective({ run: Number(span.dataset.run), style: JSON.parse(span.dataset.style || '{}') }));
    }
    const size = overrides.size ?? block.size;
    const leading = block.leading * (size / block.size);
    Object.assign(box.style, {
      fontSize: `${size * z}px`,
      lineHeight: `${leading * z}px`,
      textAlign: block.align,
      textIndent: `${block.indent * z}px`,
      left: `${(block.x0 + dx) * z}px`,
      // Baseline sits .9em below the top of a 1.2em box, centred in the line.
      top: `${(block.y + dy - size * 0.3 - leading / 2) * z}px`,
    });
    // Wraps where the saved text will; a little slack as screen and PDF widths differ slightly.
    box.style.width = `${(block.maxX - block.x0) * z + 3}px`;
  };

  const targeted = () => {
    const spans = readSpans(box, first.id);
    return selection ? splitSpans(spans, selection.start, selection.end).filter((s) => s.inside) : spans;
  };

  /** Make the toolbar reflect the text it is about to change. */
  const syncBar = () => {
    const spans = targeted();
    if (!spans.length) return;
    const looks = spans.map(effective);
    Object.assign(style, looks[0], { bold: looks.every((l) => l.bold), italic: looks.every((l) => l.italic) });
    const [family, size, bold, italic, color] = bar.querySelectorAll('select, input, button[title=Bold], button[title=Italic]');
    family.value = { ...overrides, ...spans[0].style }.family ?? '';
    if (document.activeElement !== size) size.value = Math.round(style.size * 10) / 10;
    color.value = style.color;
    bold.classList.toggle('on', style.bold);
    italic.classList.toggle('on', style.italic);
  };

  const restyle = (change) => {
    const spans = readSpans(box, first.id);
    const length = spans.reduce((n, s) => n + s.text.length, 0);
    if (selection && (selection.start > 0 || selection.end < length)) {
      // Only the selected characters change.
      const pieces = splitSpans(spans, selection.start, selection.end);
      box.replaceChildren(...pieces.map((p) => makeSpan(p.inside ? { ...p, style: { ...p.style, ...change } } : p)));
    } else {
      // Nothing (or everything) selected: the whole block changes.
      for (const [key, value] of Object.entries(change)) {
        if (value === null) delete overrides[key];
        else overrides[key] = value;
        spans.forEach((s) => delete s.style[key]);
      }
      box.replaceChildren(...spans.map(makeSpan));
    }
    apply();
    // Leave focus alone while the user is still typing in a toolbar field.
    if (selection && document.activeElement === box) selectText(box, selection.start, selection.end);
    syncBar();
  };

  const onSelection = () => {
    if (!box.isConnected) return document.removeEventListener('selectionchange', onSelection);
    // Using a toolbar field moves the selection away; remember the last one made in the text.
    const range = getSelection().rangeCount && getSelection().getRangeAt(0);
    if (document.activeElement !== box || !range || !box.contains(range.startContainer) || !box.contains(range.endContainer)) return;
    const start = textOffset(box, range.startContainer, range.startOffset);
    const end = textOffset(box, range.endContainer, range.endOffset);
    selection = end > start ? { start, end } : null;
    syncBar();
  };

  const handle = h('button', { class: 'icon move', title: 'Drag to move' }, '✥');
  handle.onpointerdown = (e) => {
    const [sx, sy] = [dx, dy];
    drag(e, (mx, my) => { dx = sx + mx / z; dy = sy + my / z; apply(); });
  };

  const bar = h('div', {
    class: 'textbar',
    onpointerdown: (e) => e.stopPropagation(),
    // Clicking a button must not drop the text selection.
    onmousedown: (e) => e.target.closest('button') && e.preventDefault(),
  },
    handle,
    ...textControls(style, { original: names.join(', '), onChange: restyle }),
    h('button', { class: 'icon', title: 'Delete text', onclick: () => { box.textContent = ''; commit(); } }, '🗑'),
    h('button', { class: 'primary', onclick: () => commit() }, 'Done'),
  );
  bar.style.left = `${block.x0 * z}px`;
  bar.style.top = `${Math.max(0, block.top * z - 46)}px`;

  const close = () => {
    editor = null;
    document.removeEventListener('selectionchange', onSelection);
    box.remove(); bar.remove(); cover.remove();
  };
  let initial;
  async function commit() {
    if (!editor) return;
    editor = null;
    const edited = readSpans(box, first.id);
    const untouched = !block.overflow && JSON.stringify(edited) === initial && !dx && !dy && !Object.keys(overrides).length;
    if (untouched) return close();
    document.removeEventListener('selectionchange', onSelection);
    bar.remove();
    try {
      const warnings = await busy(mutate('editBlock', [indexOf(el.dataset.page), { block, spans: edited, overrides, dx, dy }]));
      warnings.forEach((w) => toast(w));
    } catch (err) {
      close();
      toast(err.message, 'error');
    }
  }

  box.onpointerdown = (e) => e.stopPropagation();
  box.onkeydown = (e) => {
    e.stopPropagation();
    // Enter moves the text after the cursor to the next line.
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); commit(); }
    if (e.key === 'Escape') close();
    const key = (e.metaKey || e.ctrlKey) && { b: 'bold', i: 'italic' }[e.key.toLowerCase()];
    if (key) { e.preventDefault(); restyle({ [key]: !style[key] }); }
  };
  document.addEventListener('selectionchange', onSelection);
  editor = { commit, cancel: close };
  initial = JSON.stringify(readSpans(box, first.id));
  el.append(cover, box, bar);
  apply();
  syncBar();
  document.fonts.ready.then(() => {
    box.focus();
    // Put the caret where the user clicked.
    const caret = click && document.caretRangeFromPoint?.(click.clientX, click.clientY);
    if (caret && box.contains(caret.startContainer)) {
      getSelection().removeAllRanges();
      getSelection().addRange(caret);
    } else {
      getSelection().selectAllChildren(box);
      getSelection().collapseToEnd();
    }
  });
}

export const commitEditor = () => editor?.commit();

// ------------------------------------------------------------------ added objects

const BOXY = new Set(['image', 'whiteout', 'highlight', 'underline', 'strike', 'rect', 'ellipse', 'draw', 'link']);

function fitText(body, o) {
  const page = state.pages[indexOf(o.pageId)];
  body.style.maxWidth = `${newTextWidth(page.width, o.x) * view.zoom + 2}px`;
}

function renderObjects(el) {
  const layer = el.querySelector('.objects');
  layer.replaceChildren(...state.objects.filter((o) => o.pageId === el.dataset.page).map((o) => objectElement(el, o)));
}

function redraw(el, o) {
  const old = el.querySelector(`[data-object="${o.id}"]`);
  old?.replaceWith(objectElement(el, o));
}

function shapeContent(o, z) {
  if (o.type === 'image') return h('img', { src: o.url, alt: '', draggable: false });
  const style = {
    whiteout: `background:${o.color}`,
    highlight: `background:${o.color};opacity:.45`,
    underline: `border-bottom:${1.2 * z}px solid ${o.color}`,
    strike: `background:linear-gradient(${o.color},${o.color}) center/100% ${1.2 * z}px no-repeat`,
    rect: `border:${o.stroke * z}px solid ${o.color};margin:${(-o.stroke * z) / 2}px;width:calc(100% + ${o.stroke * z}px);height:calc(100% + ${o.stroke * z}px)`,
    ellipse: `border:${o.stroke * z}px solid ${o.color};border-radius:50%;margin:${(-o.stroke * z) / 2}px;width:calc(100% + ${o.stroke * z}px);height:calc(100% + ${o.stroke * z}px)`,
    link: 'background:rgba(40,120,255,.18);border:1px dashed #2878ff',
  }[o.type];
  if (o.type === 'draw') {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${o.w} ${o.h}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    const line = document.createElementNS(ns, 'polyline');
    line.setAttribute('points', o.points.map(([x, y]) => `${x * o.w},${y * o.h}`).join(' '));
    line.setAttribute('stroke', o.color);
    line.setAttribute('stroke-width', o.stroke);
    svg.append(line);
    return svg;
  }
  return h('div', { class: 'fill', style });
}

function select(el, id) {
  view.selected = id;
  container().querySelectorAll('.page').forEach(renderObjects);
}

function objectElement(el, o) {
  const z = view.zoom;
  const selected = view.selected === o.id;
  const root = h('div', { class: `object ${o.type} ${selected ? 'selected' : ''}` });
  root.dataset.object = o.id;
  root.style.left = `${o.x * z}px`;
  root.style.top = `${o.y * z}px`;
  let body;
  if (o.type === 'text') {
    body = h('div', { class: 'textobj', contentEditable: selected ? 'plaintext-only' : 'false', spellcheck: false, textContent: o.text });
    styleText(body, o);
    fitText(body, o);
    body.oninput = () => (o.text = body.innerText.replace(/\n$/, ''));
    body.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Escape') deselect(); };
  } else {
    root.style.width = `${o.w * z}px`;
    root.style.height = `${o.h * z}px`;
    body = shapeContent(o, z);
  }
  root.append(body);

  const startMove = (e) => {
    const before = { x: o.x, y: o.y };
    let saved = false;
    drag(e, (mx, my) => {
      if (!saved && Math.hypot(mx, my) < 3) return;
      if (!saved) { checkpoint(); saved = true; }
      o.x = before.x + mx / z;
      o.y = before.y + my / z;
      root.style.left = `${o.x * z}px`;
      root.style.top = `${o.y * z}px`;
      if (o.type === 'text') fitText(body, o);
    });
  };

  root.onpointerdown = (e) => {
    e.stopPropagation();
    if (editor) return editor.commit();
    if (!selected) {
      // Select in place so the same gesture can drag.
      view.selected = o.id;
      container().querySelectorAll('.object.selected').forEach((n) => n.classList.remove('selected'));
      startMove(e);
      addEventListener('pointerup', () => select(el, o.id), { once: true });
    } else if (o.type !== 'text') startMove(e);
  };

  if (selected) root.append(...selectionChrome(el, o, startMove));
  return root;
}

function selectionChrome(el, o, startMove) {
  const z = view.zoom;
  const remove = () => {
    checkpoint();
    state.objects = state.objects.filter((x) => x.id !== o.id);
    view.selected = null;
    renderObjects(el);
  };
  let saved = false;
  const change = (patch) => {
    if (!saved) { checkpoint(); saved = true; }
    // History holds copies, so mutating the live object is safe.
    Object.assign(o, patch);
    const root = el.querySelector(`[data-object="${o.id}"]`);
    if (o.type === 'text') styleText(root.querySelector('.textobj'), o);
    else root.firstChild.replaceWith(shapeContent(o, z));
  };

  const controls = [];
  if (o.type === 'text') {
    controls.push(h('button', { class: 'icon move', title: 'Drag to move', onpointerdown: startMove }, '✥'), ...textControls(o, { onChange: change }));
  } else if (o.type === 'link') {
    controls.push(h('input', { type: 'url', placeholder: 'https://…', value: o.url, class: 'url', oninput: (e) => change({ url: e.target.value.trim() }) }));
  } else if (o.type !== 'image') {
    controls.push(h('input', { type: 'color', value: o.color, title: 'Colour', oninput: (e) => { view.colors[o.type] = e.target.value; change({ color: e.target.value }); } }));
    if (o.stroke) controls.push(h('input', { type: 'number', min: 0.5, max: 30, step: 0.5, value: o.stroke, title: 'Line width', oninput: (e) => Number(e.target.value) > 0 && change({ stroke: Number(e.target.value) }) }));
  }
  controls.push(
    h('button', { class: 'icon', title: 'Duplicate', onclick: () => {
      checkpoint();
      const copy = { ...o, id: newId(), x: o.x + 10, y: o.y + 10 };
      state.objects.push(copy);
      view.selected = copy.id;
      renderObjects(el);
    } }, '⧉'),
    h('button', { class: 'icon', title: 'Delete', onclick: remove }, '🗑'),
  );
  const bar = h('div', { class: 'textbar attached', onpointerdown: (e) => e.stopPropagation() }, ...controls);
  if (o.y * z < 48) bar.classList.add('below');
  const parts = [bar];

  if (BOXY.has(o.type)) {
    parts.push(h('div', { class: 'resize', onpointerdown: (e) => {
      e.stopPropagation();
      const start = { w: o.w, h: o.h };
      checkpoint();
      drag(e, (mx, my) => {
        o.w = Math.max(6, start.w + mx / z);
        o.h = o.type === 'image' ? (o.w * start.h) / start.w : Math.max(6, start.h + my / z);
        const root = el.querySelector(`[data-object="${o.id}"]`);
        root.style.width = `${o.w * z}px`;
        root.style.height = `${o.h * z}px`;
      }, () => redraw(el, o));
    } }));
  }
  return parts;
}

export function deselect() {
  if (!view.selected) return false;
  view.selected = null;
  // Text boxes left empty are dropped.
  state.objects = state.objects.filter((o) => o.type !== 'text' || o.text.trim());
  container().querySelectorAll('.page').forEach(renderObjects);
  return true;
}

export function deleteSelected() {
  if (!view.selected) return;
  checkpoint();
  state.objects = state.objects.filter((o) => o.id !== view.selected);
  view.selected = null;
  container().querySelectorAll('.page').forEach(renderObjects);
}

function addObject(el, object) {
  checkpoint();
  const o = { id: newId(), pageId: el.dataset.page, ...object };
  state.objects.push(o);
  view.selected = o.id;
  container().querySelectorAll('.page').forEach(renderObjects);
  return o;
}

/** Put an image on the page, centred on (x, y) or in the visible part of the current page. */
export function placeImage({ data, url, width, height }, el, x, y, maxWidth = 200) {
  if (!el) {
    const pages = [...container().children];
    el = pages.find((p) => p.getBoundingClientRect().bottom > innerHeight / 2) || pages.at(-1);
    const rect = el.getBoundingClientRect();
    x = rect.width / 2 / view.zoom;
    y = (Math.min(Math.max(innerHeight / 2 - rect.top, 40), rect.height - 40)) / view.zoom;
  }
  const page = state.pages[indexOf(el.dataset.page)];
  const w = Math.min(maxWidth, page.width * 0.8, width * 0.75);
  const hgt = (w * height) / width;
  addObject(el, { type: 'image', data, url, w, h: hgt, x: x - w / 2, y: y - hgt / 2 });
}

function pagePointerDown(el, e) {
  if (e.button !== 0) return;
  if (editor) return editor.commit();
  if (deselect()) return;
  const z = view.zoom;
  const rect = el.getBoundingClientRect();
  const x = (e.clientX - rect.left) / z;
  const y = (e.clientY - rect.top) / z;
  const tool = view.tool;

  if (view.pending) {
    placeImage(view.pending, el, x, y, 160);
    view.pending = null;
    return view.onToolDone();
  }
  if (tool === 'text') {
    e.preventDefault();
    const o = addObject(el, { type: 'text', x, y: y - 10, text: '', size: 14, family: 'Arimo', bold: false, italic: false, color: '#000000' });
    el.querySelector(`[data-object="${o.id}"] .textobj`).focus();
    return;
  }
  if (!BOXY.has(tool) || tool === 'image') return;

  const color = view.colors[tool];
  if (tool === 'draw') {
    const points = [[x, y]];
    const preview = h('div', { class: 'object draw', style: 'left:0;top:0;width:100%;height:100%' });
    el.append(preview);
    const bounds = () => {
      const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
      const bx = Math.min(...xs), by = Math.min(...ys);
      return { x: bx, y: by, w: Math.max(...xs) - bx || 1, h: Math.max(...ys) - by || 1 };
    };
    drag(e, (_x, _y, ev) => {
      points.push([(ev.clientX - rect.left) / z, (ev.clientY - rect.top) / z]);
      const page = state.pages[indexOf(el.dataset.page)];
      preview.replaceChildren(shapeContent({ type: 'draw', color, stroke: 2, w: page.width, h: page.height, points: points.map(([px, py]) => [px / page.width, py / page.height]) }, z));
    }, () => {
      preview.remove();
      if (points.length < 2) return;
      const b = bounds();
      addObject(el, { type: 'draw', color, stroke: 2, ...b, points: points.map(([px, py]) => [(px - b.x) / b.w, (py - b.y) / b.h]) });
      deselect(); // keep drawing without the selection box in the way
    });
    return;
  }

  const ghost = h('div', { class: 'ghost' });
  el.append(ghost);
  const box = (mx, my) => ({ x: Math.min(x, x + mx / z), y: Math.min(y, y + my / z), w: Math.abs(mx / z), h: Math.abs(my / z) });
  drag(e, (mx, my) => {
    const b = box(mx, my);
    ghost.style.cssText = `left:${b.x * z}px;top:${b.y * z}px;width:${b.w * z}px;height:${b.h * z}px`;
  }, (mx, my) => {
    ghost.remove();
    let b = box(mx, my);
    if (b.w < 4 || b.h < 4) b = { x, y: y - 8, w: 100, h: 16 };
    addObject(el, { type: tool, color, ...b, ...(tool === 'rect' || tool === 'ellipse' ? { stroke: 2 } : {}), ...(tool === 'link' ? { url: '' } : {}) });
  });
}
