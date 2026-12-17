// Document state plus undo history. Existing-content changes live in `bytes`;
// things the user adds stay movable in `objects` until export.
import { call } from './client.js';

const LIMIT = 30;
let uid = 0;
export const newId = () => `i${++uid}`;

export const state = {
  name: 'document.pdf',
  bytes: null,
  pages: [], // { id, width, height }
  objects: [], // { id, pageId, type, x, y, w, h, ... } in PDF points
  version: 0, // bumps whenever page content changes
};

const past = [];
const future = [];
let listener = () => {};
export const onChange = (fn) => (listener = fn);

const snapshot = () => ({
  bytes: state.bytes,
  pages: state.pages.map((p) => ({ ...p })),
  objects: state.objects.map((o) => ({ ...o })),
});

export function checkpoint(entry = snapshot()) {
  past.push(entry);
  if (past.length > LIMIT) past.shift();
  future.length = 0;
  listener('history');
}

export const canUndo = () => past.length > 0;
export const canRedo = () => future.length > 0;

// Changes run one after another, so each snapshot sees the previous result.
let chain = Promise.resolve();
function serial(task) {
  const next = chain.then(task);
  chain = next.catch(() => {});
  return next;
}

async function restore(from, to) {
  if (!from.length) return;
  to.push(snapshot());
  const entry = from.pop();
  if (entry.bytes !== state.bytes) {
    await call('open', entry.bytes);
    state.version++;
  }
  Object.assign(state, entry);
  listener('all');
}
export const undo = () => serial(() => restore(past, future));
export const redo = () => serial(() => restore(future, past));

export async function load(bytes, name, password) {
  const info = await call('open', bytes, password);
  // Keep an unencrypted copy so undo never needs the password again.
  state.bytes = await call('save');
  state.name = name;
  state.pages = info.pages.map((p) => ({ id: newId(), ...p }));
  state.objects = [];
  state.version++;
  past.length = future.length = 0;
}

/** Run a change to the PDF itself. `pageIds` maps old page ids onto the new page list. */
export const mutate = (method, args, pageIds) => serial(() => apply(method, args, pageIds));

async function apply(method, args, pageIds = state.pages.map((p) => p.id)) {
  const before = snapshot();
  let response;
  try {
    response = await call(method, ...args);
  } catch (err) {
    await call('open', before.bytes);
    throw err;
  }
  checkpoint(before);
  state.bytes = response.bytes;
  state.pages = response.info.pages.map((p, i) => ({ id: pageIds[i] ?? newId(), ...p }));
  state.objects = state.objects.filter((o) => state.pages.some((p) => p.id === o.pageId));
  state.version++;
  listener('all');
  return response.result;
}

export function objectsByPage() {
  const out = {};
  state.pages.forEach((page, i) => {
    const list = state.objects.filter((o) => o.pageId === page.id);
    if (list.length) out[i] = list;
  });
  return out;
}
