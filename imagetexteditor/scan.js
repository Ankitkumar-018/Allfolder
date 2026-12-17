// The "Scan" section: crop and straighten a photographed page, and change its
// colors. Colors are a layer over the edited image, so text stays editable.
const Scan = (() => {
  const view = $('view'), vctx = view.getContext('2d', { willReadFrequently: true });
  const layer = $('corners'), outline = $('outline');
  const SLIDERS = ['brightness', 'contrast', 'warmth', 'saturation'];
  let preset = 'original', corners = null, open = false, queued = false;

  const value = id => Number($(id).value);
  const active = () => preset !== 'original' || SLIDERS.some(id => value(id));

  // ---------- colors ----------

  /** The paper's own light across the picture: text removed, shadows kept. */
  function lighting(source) {
    const scale = Math.min(1, 160 / Math.max(source.width, source.height));
    const small = document.createElement('canvas');
    const w = small.width = Math.max(1, Math.round(source.width * scale));
    const h = small.height = Math.max(1, Math.round(source.height * scale));
    const g = small.getContext('2d', { willReadFrequently: true });
    g.drawImage(source, 0, 0, w, h);
    const image = g.getImageData(0, 0, w, h);
    let data = image.data;
    for (let pass = 0; pass < 5; pass++) { // brightest neighbour wins over ink
      const next = data.slice();
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          for (let c = 0; c < 3; c++) {
            let best = 0;
            for (let ny = Math.max(0, y - 1); ny <= Math.min(h - 1, y + 1); ny++) {
              for (let nx = Math.max(0, x - 1); nx <= Math.min(w - 1, x + 1); nx++) {
                best = Math.max(best, data[(ny * w + nx) * 4 + c]);
              }
            }
            next[(y * w + x) * 4 + c] = best;
          }
        }
      }
      data = next;
    }
    image.data.set(data);
    g.putImageData(image, 0, 0);
    const full = document.createElement('canvas');
    full.width = source.width;
    full.height = source.height;
    const f = full.getContext('2d', { willReadFrequently: true });
    f.filter = `blur(${Math.ceil(3 / scale)}px)`;
    f.drawImage(small, 0, 0, full.width, full.height);
    f.filter = 'none';
    f.globalCompositeOperation = 'destination-over'; // the blur thins the edges
    f.drawImage(small, 0, 0, full.width, full.height);
    return f.getImageData(0, 0, full.width, full.height).data;
  }

  function paint() {
    queued = false;
    view.hidden = !active() || showOriginal;
    if (view.hidden) return;
    view.width = canvas.width;
    view.height = canvas.height;
    vctx.drawImage(canvas, 0, 0);
    const image = vctx.getImageData(0, 0, view.width, view.height);
    const d = image.data;
    const light = preset === 'magic' || preset === 'bw' ? lighting(canvas) : null;
    const bright = value('brightness') * 1.2;
    const contrast = 1 + value('contrast') / 100 + (preset === 'lighten' ? 0.08 : 0);
    const warmth = value('warmth') * 0.5 + (preset === 'warm' ? 22 : preset === 'cool' ? -22 : 0);
    const saturation = 1 + value('saturation') / 100 + (preset === 'magic' ? 0.25 : 0);

    for (let p = 0; p < d.length; p += 4) {
      let r = d[p], g = d[p + 1], b = d[p + 2];
      if (light) { // even out shadows: paper becomes white
        r = Math.min(255, r * 255 / Math.max(40, light[p]));
        g = Math.min(255, g * 255 / Math.max(40, light[p + 1]));
        b = Math.min(255, b * 255 / Math.max(40, light[p + 2]));
      }
      if (preset === 'magic') {
        r = (r - 128) * 1.3 + 122; g = (g - 128) * 1.3 + 122; b = (b - 128) * 1.3 + 122;
      } else if (preset === 'bw') {
        r = g = b = Math.max(0, Math.min(255, (r * 0.3 + g * 0.6 + b * 0.1 - 185) * 4 + 128));
      } else if (preset === 'gray') {
        r = g = b = r * 0.3 + g * 0.6 + b * 0.1;
      } else if (preset === 'sepia') {
        const y = r * 0.3 + g * 0.6 + b * 0.1;
        r = y + 36; g = y + 12; b = y - 20;
      } else if (preset === 'lighten') {
        r += 28; g += 28; b += 28;
      }
      const y = r * 0.3 + g * 0.6 + b * 0.1;
      d[p] = (y + (r - y) * saturation - 128) * contrast + 128 + bright + warmth;
      d[p + 1] = (y + (g - y) * saturation - 128) * contrast + 128 + bright + warmth * 0.25;
      d[p + 2] = (y + (b - y) * saturation - 128) * contrast + 128 + bright - warmth;
    }
    vctx.putImageData(image, 0, 0);
  }

  // Several changes in one moment are painted once.
  function refresh() {
    if (!queued) { queued = true; requestAnimationFrame(paint); }
  }

  /** What "Download" should save. */
  function output() {
    if (!active()) return canvas;
    paint();
    return view;
  }

  function choose(name) {
    preset = name;
    for (const b of $('presets').children) b.classList.toggle('on', b.dataset.preset === name);
    refresh();
  }
  for (const b of $('presets').children) b.onclick = () => choose(b.dataset.preset);
  for (const id of SLIDERS) $(id).oninput = refresh;
  $('resetColor').onclick = () => {
    for (const id of SLIDERS) $(id).value = 0;
    choose('original');
  };

  // ---------- crop and straighten ----------

  /** The four corners of the page: the largest bright area of the photo. */
  function findPage() {
    const W = original.width, H = original.height;
    const scale = Math.min(1, 300 / Math.max(W, H));
    const c = document.createElement('canvas');
    const w = c.width = Math.max(1, Math.round(W * scale));
    const h = c.height = Math.max(1, Math.round(H * scale));
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(canvas, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    const gray = Array.from({ length: w * h }, (_, i) => d[i * 4] * 0.3 + d[i * 4 + 1] * 0.6 + d[i * 4 + 2] * 0.1);
    // Split dark from light where the two groups differ the most (Otsu).
    let best = 0, threshold = 128;
    for (let t = 20; t < 240; t += 4) {
      let n = 0, low = 0, high = 0;
      for (const v of gray) if (v < t) { n++; low += v; } else high += v;
      if (!n || n === gray.length) continue;
      const diff = high / (gray.length - n) - low / n;
      if (n * (gray.length - n) * diff * diff > best) { best = n * (gray.length - n) * diff * diff; threshold = t; }
    }
    const seen = new Uint8Array(w * h);
    let page = [];
    for (let start = 0; start < w * h; start++) {
      if (seen[start] || gray[start] < threshold) continue;
      const area = [start];
      seen[start] = 1;
      for (let n = 0; n < area.length; n++) {
        const i = area[n];
        for (const j of [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w]) {
          if (j >= 0 && j < w * h && !seen[j] && gray[j] >= threshold) { seen[j] = 1; area.push(j); }
        }
      }
      if (area.length > page.length) page = area;
    }
    if (page.length < w * h * 0.2) {
      const x = W * 0.04, y = H * 0.04;
      return [{ x, y }, { x: W - x, y }, { x: W - x, y: H - y }, { x, y: H - y }];
    }
    const far = score => page.reduce((a, i) => (score(i % w, (i / w) | 0) > score(a % w, (a / w) | 0) ? i : a), page[0]);
    // top-left, top-right, bottom-right, bottom-left
    return [(x, y) => -x - y, (x, y) => x - y, (x, y) => x + y, (x, y) => y - x].map(score => {
      const i = far(score);
      return { x: Math.min(W, (i % w + 0.5) / scale), y: Math.min(H, (((i / w) | 0) + 0.5) / scale) };
    });
  }

  function showCorners() {
    layer.hidden = !corners;
    $('cropActions').hidden = !corners;
    $('crop').hidden = !!corners;
    if (!corners) return;
    outline.setAttribute('viewBox', `0 0 ${canvas.width} ${canvas.height}`);
    outline.firstElementChild.setAttribute('points', corners.map(p => `${p.x},${p.y}`).join(' '));
    layer.querySelectorAll('.corner').forEach((el, i) => {
      el.style.left = `${corners[i].x / canvas.width * 100}%`;
      el.style.top = `${corners[i].y / canvas.height * 100}%`;
    });
  }

  layer.querySelectorAll('.corner').forEach((el, i) => {
    el.onpointerdown = e => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      el.onpointermove = ev => { corners[i] = point(ev); showCorners(); };
      el.onpointerup = el.onpointercancel = () => { el.onpointermove = null; };
    };
  });

  // Maps a point of the flat page to the photo (a perspective transform).
  function mapping(w, h, quad) {
    const rows = [];
    [[0, 0], [w, 0], [w, h], [0, h]].forEach(([u, v], i) => {
      const { x, y } = quad[i];
      rows.push([u, v, 1, 0, 0, 0, -u * x, -v * x, x], [0, 0, 0, u, v, 1, -u * y, -v * y, y]);
    });
    for (let c = 0; c < 8; c++) {
      let p = c;
      for (let r = c + 1; r < 8; r++) if (Math.abs(rows[r][c]) > Math.abs(rows[p][c])) p = r;
      [rows[c], rows[p]] = [rows[p], rows[c]];
      for (let r = 0; r < 8; r++) {
        if (r === c) continue;
        const k = rows[r][c] / (rows[c][c] || 1e-9);
        for (let j = c; j < 9; j++) rows[r][j] -= k * rows[c][j];
      }
    }
    return rows.map((row, i) => row[8] / (row[i] || 1e-9));
  }

  function straighten(source, quad) {
    const length = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const [tl, tr, br, bl] = quad;
    let w = Math.max(length(tl, tr), length(bl, br)), h = Math.max(length(tl, bl), length(tr, br));
    const limit = Math.min(1, 3000 / Math.max(w, h));
    w = Math.max(10, Math.round(w * limit));
    h = Math.max(10, Math.round(h * limit));
    const [a, b, c, d, e, f, g, k] = mapping(w, h, quad);
    const W = source.width, H = source.height;
    const src = source.getContext('2d').getImageData(0, 0, W, H).data;
    const out = new ImageData(w, h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        const z = g * (u + 0.5) + k * (v + 0.5) + 1;
        const x = Math.max(0, Math.min(W - 1.001, (a * (u + 0.5) + b * (v + 0.5) + c) / z - 0.5));
        const y = Math.max(0, Math.min(H - 1.001, (d * (u + 0.5) + e * (v + 0.5) + f) / z - 0.5));
        const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0;
        const p = (y0 * W + x0) * 4, q = p + W * 4, o = (v * w + u) * 4;
        for (let ch = 0; ch < 4; ch++) {
          out.data[o + ch] = (src[p + ch] * (1 - fx) + src[p + 4 + ch] * fx) * (1 - fy) +
            (src[q + ch] * (1 - fx) + src[q + 4 + ch] * fx) * fy;
        }
      }
    }
    const result = document.createElement('canvas');
    result.width = w;
    result.height = h;
    result.getContext('2d').putImageData(out, 0, 0);
    return result;
  }

  function copyOf(source) {
    const c = document.createElement('canvas');
    c.width = source.width;
    c.height = source.height;
    c.getContext('2d').drawImage(source, 0, 0);
    return c;
  }

  // Use `image` as the new picture. "Undo" brings the old one back.
  function replace(image) {
    detection++;
    rubHistory.push({ image: copyOf(original), regions: [...regions], pictures: Pictures.snapshot() });
    $('undo').disabled = false;
    original.width = canvas.width = image.width;
    original.height = canvas.height = image.height;
    octx.drawImage(image, 0, 0);
    regions = [];
    Pictures.restore(); // they are part of the new picture
    selected = null;
    layout();
    show();
  }

  $('crop').onclick = () => { corners = findPage(); showCorners(); status('Drag the 4 corners onto the page, then press "Scan".'); };
  $('cancelCrop').onclick = () => { corners = null; showCorners(); };
  $('applyCrop').onclick = () => {
    const quad = corners;
    corners = null;
    showCorners();
    replace(straighten(copyOf(canvas), quad)); // text edits go into the scan
    status('Scanned. Now pick a color style.');
  };
  $('rotate').onclick = () => {
    corners = null;
    showCorners();
    const turned = document.createElement('canvas');
    turned.width = canvas.height;
    turned.height = canvas.width;
    const g = turned.getContext('2d');
    g.translate(turned.width, 0);
    g.rotate(Math.PI / 2);
    g.drawImage(canvas, 0, 0);
    replace(turned);
  };

  // ---------- the section itself ----------

  function toggle(next = !open) {
    open = next;
    corners = null;
    showCorners();
    if (open) { setMode(null); selected = null; Pictures.deselect(); }
    $('scan').classList.toggle('on', open);
    $('scanPanel').hidden = !open;
    $('hint').hidden = open;
    show();
  }
  $('scan').onclick = () => toggle();

  function reset() {
    $('resetColor').onclick();
    toggle(false);
  }

  return { refresh, output, reset, toggle, isOpen: () => open };
})();
