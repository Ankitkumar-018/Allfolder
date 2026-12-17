import './style.css';
import { call } from './client.js';
import { state, load, mutate, objectsByPage, undo, redo, canUndo, canRedo, onChange } from './state.js';
import { view, renderPages, renderThumbs, setTool, commitEditor, deselect, deleteSelected, placeImage } from './viewer.js';
import { createSignature } from './signature.js';
import { h, busy, toast, modal } from './ui.js';

const $ = (s) => document.querySelector(s);
const HINTS = {
  text: 'Click text to edit it: it wraps to the next line by itself, Enter breaks a line, Backspace at a line start pulls it up. Select words first to style only those. Click an empty spot to add new text.',
  link: 'Drag over an area, then type the web address.',
  forms: 'Fill in the highlighted form fields.',
  whiteout: 'Drag to cover content. This hides it but does not delete it from the file.',
  highlight: 'Drag over text to highlight it.',
  underline: 'Drag over text to underline it.',
  strike: 'Drag over text to strike it out.',
  draw: 'Draw freehand on the page.',
  rect: 'Drag to draw a rectangle.',
  ellipse: 'Drag to draw an ellipse.',
  sign: 'Click on the page where the signature should go.',
};

function syncToolbar() {
  document.querySelectorAll('[data-tool]').forEach((b) => b.classList.toggle('on', b.dataset.tool === view.tool));
  $('#hint').textContent = HINTS[view.tool] || '';
  $('#undo').disabled = !canUndo();
  $('#redo').disabled = !canRedo();
  $('#zoom-label').textContent = `${Math.round((view.zoom / 1.35) * 100)}%`;
}

function refresh() {
  renderPages();
  renderThumbs();
  syncToolbar();
}
onChange((kind) => (kind === 'all' ? refresh() : syncToolbar()));

function choose(tool) {
  commitEditor();
  view.pending = null;
  setTool(tool);
  syncToolbar();
}
view.onToolDone = () => choose('text');

async function openFile(bytes, name) {
  let password;
  for (;;) {
    try {
      await busy(load(bytes, name, password));
      break;
    } catch (err) {
      if (!/PASSWORD/.test(err.message)) return toast(`Could not open this file: ${err.message}`, 'error');
      if (err.message === 'WRONG_PASSWORD') toast('Wrong password.', 'error');
      password = await modal('This PDF is password protected', (close) => {
        const input = h('input', { type: 'password', placeholder: 'Password', autofocus: true });
        return h('form', { class: 'dialog-body', onsubmit: (e) => { e.preventDefault(); close(input.value); } }, input, h('button', { class: 'primary' }, 'Open'));
      });
      if (!password) return;
    }
  }
  $('#start').hidden = true;
  $('#app').hidden = false;
  $('#filename').textContent = name;
  $('#pages').replaceChildren();
  view.selected = view.pending = null;
  view.tool = 'text';
  refresh();
}

const readFile = async (file) => file && openFile(new Uint8Array(await file.arrayBuffer()), file.name);

for (const input of document.querySelectorAll('.pdf-input')) {
  input.addEventListener('change', () => {
    readFile(input.files[0]);
    input.value = '';
  });
}
$('#sample').onclick = async () => {
  const res = await fetch('./sample.pdf');
  openFile(new Uint8Array(await res.arrayBuffer()), 'sample.pdf');
};
addEventListener('dragover', (e) => e.preventDefault());
addEventListener('drop', (e) => {
  e.preventDefault();
  const file = e.dataTransfer.files[0];
  if (!file) return;
  if (!/pdf$/i.test(file.name)) return toast('Please drop a PDF file.', 'error');
  if (state.bytes && !confirm('Open this file? Changes you have not downloaded will be lost.')) return;
  readFile(file);
});

document.querySelectorAll('[data-tool]').forEach((b) => {
  b.onclick = () => {
    b.closest('details')?.removeAttribute('open');
    choose(b.dataset.tool);
  };
});
// Only one dropdown open at a time.
document.addEventListener('click', (e) => document.querySelectorAll('details[open]').forEach((d) => !d.contains(e.target) && d.removeAttribute('open')));

$('#image-input').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  // Re-encode so every browser-readable format works, with EXIF rotation applied.
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return toast('That image could not be read.', 'error');
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  const canvas = h('canvas', { width: Math.round(bitmap.width * scale), height: Math.round(bitmap.height * scale) });
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
  const blob = await new Promise((r) => canvas.toBlob(r, type, 0.92));
  placeImage({ data: new Uint8Array(await blob.arrayBuffer()), url: URL.createObjectURL(blob), width: canvas.width, height: canvas.height });
});
$('#image').onclick = () => { commitEditor(); $('#image-input').click(); };

$('#sign').onclick = async () => {
  await commitEditor();
  const signature = await createSignature();
  if (!signature) return;
  const data = new Uint8Array(await (await fetch(signature.url)).arrayBuffer());
  choose('sign');
  view.pending = { ...signature, data };
};

$('#find').onclick = async () => {
  await commitEditor();
  modal('Find and replace', (close) => {
    const find = h('input', { type: 'text', placeholder: 'Find', autofocus: true });
    const replace = h('input', { type: 'text', placeholder: 'Replace with' });
    const matchCase = h('input', { type: 'checkbox' });
    return h('form', {
      class: 'dialog-body',
      onsubmit: async (e) => {
        e.preventDefault();
        if (!find.value) return;
        close(true);
        try {
          const { count, warnings } = await busy(mutate('replaceAll', [find.value, replace.value, matchCase.checked]));
          toast(count ? `Replaced ${count} occurrence${count > 1 ? 's' : ''}.` : 'No matches found.');
          warnings.forEach((w) => toast(w));
        } catch (err) {
          toast(err.message, 'error');
        }
      },
    }, find, replace, h('label', { class: 'row' }, matchCase, 'Match case'), h('button', { class: 'primary' }, 'Replace all'));
  });
};

const zoomBy = (factor) => {
  commitEditor();
  view.zoom = Math.min(4, Math.max(0.5, view.zoom * factor));
  renderPages();
  syncToolbar();
};
$('#zoom-in').onclick = () => zoomBy(1.2);
$('#zoom-out').onclick = () => zoomBy(1 / 1.2);
$('#undo').onclick = () => busy(undo());
$('#redo').onclick = () => busy(redo());

$('#apply').onclick = async () => {
  await commitEditor();
  deselect();
  try {
    const bytes = await busy(call('export', objectsByPage()));
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    h('a', { href: url, download: state.name.replace(/\.pdf$/i, '') + '-edited.pdf' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  } catch (err) {
    toast(`Could not save: ${err.message}`, 'error');
  }
};

// Clicking anywhere outside the page saves the line being edited.
$('#app').addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.page')) commitEditor();
}, true);

addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea, select, [contenteditable="plaintext-only"], dialog')) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    busy(e.shiftKey ? redo() : undo());
  } else if (e.key === 'Delete' || e.key === 'Backspace') deleteSelected();
  else if (e.key === 'Escape') deselect();
});
addEventListener('beforeunload', (e) => canUndo() && e.preventDefault());
