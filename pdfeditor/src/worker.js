import { PdfEngine } from './engine/engine.js';
import { fontUrls } from './assets.js';

const engine = new PdfEngine(async (path) => {
  const res = await fetch(fontUrls[path]);
  if (!res.ok) throw new Error(`Could not load font ${path}`);
  return new Uint8Array(await res.arrayBuffer());
});

const MUTATIONS = new Set(['editBlock', 'editRuns', 'replaceAll', 'setField', 'rotatePage', 'deletePage', 'movePage', 'insertBlank', 'stamp']);
let queue = Promise.resolve();

self.onmessage = ({ data: { id, method, args } }) => {
  // One request at a time: they all share a single document.
  queue = queue.then(async () => {
    try {
      let result = await engine[method](...args);
      if (MUTATIONS.has(method)) result = { result, bytes: engine.save(), info: engine.info() };
      self.postMessage({ id, result });
    } catch (err) {
      self.postMessage({ id, error: err.message || String(err) });
    }
  });
};

// MuPDF loads with top-level await, so tell the page when we can receive.
self.postMessage({ ready: true });
