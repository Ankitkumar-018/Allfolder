// Image processing and font matching. No UI code here.
const Engine = (() => {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function median(values) {
    const s = [...values].sort((a, b) => a - b);
    return s[s.length >> 1];
  }

  // Otsu threshold over values 0..255
  function otsu(values) {
    const hist = new Array(256).fill(0);
    for (const v of values) hist[v]++;
    let total = 0;
    for (let i = 0; i < 256; i++) total += i * hist[i];
    let sumB = 0, nB = 0, best = 0, threshold = 40;
    for (let t = 0; t < 256; t++) {
      nB += hist[t];
      sumB += t * hist[t];
      const nF = values.length - nB;
      if (!nB || !nF) continue;
      const diff = sumB / nB - (total - sumB) / nF;
      const score = nB * nF * diff * diff;
      if (score > best) { best = score; threshold = t; }
    }
    return threshold;
  }

  /**
   * Look at the text inside `box`: which pixels are letters, what color they
   * are, and where their exact bounds lie.
   */
  function analyze(ctx, box, grow, slack) {
    const W = ctx.canvas.width, H = ctx.canvas.height;
    const pad = Math.max(4, Math.round(box.h * 0.25)) + grow;
    const x = clamp(Math.floor(box.x - pad), 0, W - 1);
    const y = clamp(Math.floor(box.y - pad), 0, H - 1);
    const w = clamp(Math.ceil(box.x + box.w + pad), x + 1, W) - x;
    const h = clamp(Math.ceil(box.y + box.h + pad), y + 1, H) - y;
    const data = ctx.getImageData(x, y, w, h).data;

    // Only pixels inside the box (plus a tiny margin) may count as letters,
    // so neighbouring lines and borders are left alone.
    const margin = slack ?? Math.max(1, Math.round(box.h * 0.08));
    const ix0 = clamp(Math.floor(box.x - margin) - x, 0, w);
    const iy0 = clamp(Math.floor(box.y - margin) - y, 0, h);
    const ix1 = clamp(Math.ceil(box.x + box.w + margin) - x, 0, w);
    const iy1 = clamp(Math.ceil(box.y + box.h + margin) - y, 0, h);

    // Background model: sample a ring just outside the box, smooth each side,
    // and blend the four sides. This follows gradients.
    const rx0 = Math.max(0, ix0 - 2), rx1 = Math.min(w - 1, ix1 + 1);
    const ry0 = Math.max(0, iy0 - 2), ry1 = Math.min(h - 1, iy1 + 1);
    const side = (length, pixelAt) => {
      const raw = [];
      for (let i = 0; i < length; i++) {
        const p = pixelAt(i) * 4;
        raw.push([data[p], data[p + 1], data[p + 2]]);
      }
      const r = Math.max(4, Math.round(box.h / 2));
      return raw.map((_, i) => {
        const win = raw.slice(Math.max(0, i - r), i + r + 1);
        return [0, 1, 2].map(c => median(win.map(p => p[c])));
      });
    };
    const top = side(w, i => ry0 * w + i), bottom = side(w, i => ry1 * w + i);
    const left = side(h, i => i * w + rx0), right = side(h, i => i * w + rx1);

    const dist = new Uint8Array(w * h);
    const inside = [];
    for (let py = iy0; py < iy1; py++) {
      for (let px = ix0; px < ix1; px++) {
        const i = py * w + px, p = i * 4;
        const wt = 1 / (py - ry0 + 1), wb = 1 / (ry1 - py + 1);
        const wl = 1 / (px - rx0 + 1), wr = 1 / (rx1 - px + 1);
        const sum = wt + wb + wl + wr;
        let d = 0;
        for (let c = 0; c < 3; c++) {
          const bg = (top[px][c] * wt + bottom[px][c] * wb + left[py][c] * wl + right[py][c] * wr) / sum;
          d = Math.max(d, Math.abs(data[p + c] - bg));
        }
        dist[i] = Math.round(d);
        inside.push(dist[i]);
      }
    }

    const threshold = Math.max(24, otsu(inside) * 0.8);
    const mask = new Uint8Array(w * h);
    let minX = w, minY = h, maxX = -1, maxY = -1, count = 0;
    for (let i = 0; i < w * h; i++) {
      if (dist[i] < threshold) continue;
      const px = i % w, py = (i / w) | 0;
      mask[i] = 1;
      count++;
      minX = Math.min(minX, px); maxX = Math.max(maxX, px);
      minY = Math.min(minY, py); maxY = Math.max(maxY, py);
    }
    if (!count) return null;

    // Text color: the pixels furthest from the background (skips soft edges).
    const strong = [];
    for (let i = 0; i < w * h; i++) if (mask[i]) strong.push(i);
    strong.sort((a, b) => dist[b] - dist[a]);
    const core = strong.slice(0, Math.max(1, Math.round(count * 0.35)));
    const color = '#' + [0, 1, 2]
      .map(c => median(core.map(i => data[i * 4 + c])).toString(16).padStart(2, '0'))
      .join('');

    // The letters without their soft edges, for judging how thick they are.
    const half = median(core.map(i => dist[i])) * 0.5;
    const solid = Uint8Array.from(dist, d => (d >= half ? 1 : 0));

    return {
      area: { x, y, w, h },
      mask,
      solid,
      color,
      ink: { x: x + minX, y: y + minY, w: maxX - minX + 1, h: maxY - minY + 1 },
    };
  }

  function dilate(mask, w, h, radius) {
    let cur = mask;
    for (let r = 0; r < radius; r++) {
      const next = cur.slice();
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (cur[i]) continue;
          if ((x > 0 && cur[i - 1]) || (x < w - 1 && cur[i + 1]) ||
              (y > 0 && cur[i - w]) || (y < h - 1 && cur[i + w])) next[i] = 1;
        }
      }
      cur = next;
    }
    return cur;
  }

  /** Returns a canvas holding rebuilt background only where letters were. */
  function erasePatch(ctx, info, grow) {
    const { x, y, w, h } = info.area;
    // Look further around than the box, to have background to work from.
    const bx = Math.max(0, x - 40), by = Math.max(0, y - 40);
    const bw = Math.min(ctx.canvas.width, x + w + 40) - bx, bh = Math.min(ctx.canvas.height, y + h + 40) - by;
    const wide = new Uint8Array(bw * bh);
    for (let i = 0; i < w * h; i++) if (info.mask[i]) wide[(((i / w) | 0) + y - by) * bw + (i % w) + x - bx] = 1;
    const patch = document.createElement('canvas');
    patch.width = w;
    patch.height = h;
    patch.getContext('2d').drawImage(inpaint(ctx, { x: bx, y: by, w: bw, h: bh }, wide, grow), bx - x, by - y);
    return patch;
  }

  // Smooth fill, for when there is too little around to copy from.
  function diffuse(ctx, { x, y, w, h }, mask) {
    const src = ctx.getImageData(x, y, w, h).data;
    const px = Float32Array.from(src);
    const known = Uint8Array.from(mask, m => (m ? 0 : 1));
    const neighbours = i => {
      const cx = i % w, cy = (i / w) | 0, out = [];
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx, ny = cy + dy;
          if ((dx || dy) && nx >= 0 && ny >= 0 && nx < w && ny < h) out.push(ny * w + nx);
        }
      }
      return out;
    };

    // Fill from the outside inwards.
    const holes = [];
    for (let i = 0; i < w * h; i++) if (mask[i]) holes.push(i);
    let pending = holes;
    while (pending.length) {
      const filled = [], waiting = [];
      for (const i of pending) {
        const ns = neighbours(i).filter(n => known[n]);
        if (!ns.length) { waiting.push(i); continue; }
        for (let c = 0; c < 3; c++) px[i * 4 + c] = ns.reduce((s, n) => s + px[n * 4 + c], 0) / ns.length;
        filled.push(i);
      }
      if (!filled.length) break;
      for (const i of filled) known[i] = 1;
      pending = waiting;
    }

    // Smooth the filled area so no streaks remain.
    const around = holes.map(neighbours);
    for (let pass = 0; pass < 60; pass++) {
      holes.forEach((i, k) => {
        const ns = around[k];
        for (let c = 0; c < 3; c++) {
          let s = 0;
          for (const n of ns) s += px[n * 4 + c];
          px[i * 4 + c] = s / ns.length;
        }
      });
    }

    const patch = document.createElement('canvas');
    patch.width = w;
    patch.height = h;
    const out = new ImageData(w, h);
    for (const i of holes) {
      out.data.set([px[i * 4], px[i * 4 + 1], px[i * 4 + 2], 255], i * 4);
    }
    patch.getContext('2d').putImageData(out, 0, 0);
    return patch;
  }

  /**
   * A flat or evenly shaded background around the hole, ignoring anything else
   * there (such as a neighbouring letter). Null if the background is not plain.
   */
  function plainBackground(data, ring, w) {
    const samples = ring.map(i => [i % w, (i / w) | 0, data[i * 4], data[i * 4 + 1], data[i * 4 + 2]]);
    if (samples.length < 12) return null;
    let planes = [2, 3, 4].map(c => [median(samples.map(s => s[c])), 0, 0]);
    const off = s => Math.max(...planes.map(([a, bx, by], c) => Math.abs(s[c + 2] - a - bx * s[0] - by * s[1])));
    // Least squares for value = a + bx*x + by*y.
    const solve = (list, c) => {
      const n = list.length;
      let mx = 0, my = 0, mv = 0, xx = 0, yy = 0, xy = 0, xv = 0, yv = 0;
      for (const s of list) { mx += s[0] / n; my += s[1] / n; mv += s[c] / n; }
      for (const s of list) {
        const x = s[0] - mx, y = s[1] - my, v = s[c] - mv;
        xx += x * x; yy += y * y; xy += x * y; xv += x * v; yv += y * v;
      }
      const det = xx * yy - xy * xy;
      const bx = det > 1e-6 ? (xv * yy - yv * xy) / det : 0;
      const by = det > 1e-6 ? (yv * xx - xv * xy) / det : 0;
      return [mv - bx * mx - by * my, bx, by];
    };
    for (const limit of [60, 40, 25, 16, 12, 12]) {
      const close = samples.filter(s => off(s) <= limit);
      if (close.length < 12) return null;
      planes = [2, 3, 4].map(c => solve(close, c));
    }
    return samples.filter(s => off(s) <= 12).length >= samples.length * 0.82 ? planes : null;
  }

  /**
   * Fill the hole by copying real pieces of the surroundings, so that texture
   * stays sharp. Changes `data`; false if there is nothing to copy from.
   */
  function copyTexture(data, hole, w, h) {
    const R = 4, n = w * h; // patches are 9 x 9
    const unknown = Uint8Array.from(hole);
    const nearHole = dilate(hole, w, h, R); // a source patch must not touch it
    const valid = (x, y) => x >= R && y >= R && x < w - R && y < h - R && !nearHole[y * w + x];
    const sources = [];
    for (let i = 0; i < n; i++) if (valid(i % w, (i / w) | 0)) sources.push(i);
    if (!sources.length) return false;
    const from = new Int32Array(n).fill(-1); // where each filled pixel came from

    let front = [];
    const touchesKnown = i => (i % w > 0 && !unknown[i - 1]) || (i % w < w - 1 && !unknown[i + 1]) ||
      (i >= w && !unknown[i - w]) || (i < n - w && !unknown[i + w]);
    for (let i = 0; i < n; i++) if (unknown[i] && touchesKnown(i)) front.push(i);

    while (front.length) {
      for (const target of front) {
        if (!unknown[target]) continue;
        const tx = target % w, ty = (target / w) | 0;
        const known = [];
        for (let dy = -R; dy <= R; dy++) {
          for (let dx = -R; dx <= R; dx++) {
            const x = tx + dx, y = ty + dy;
            if (x >= 0 && y >= 0 && x < w && y < h && !unknown[y * w + x]) known.push([dx, dy, (y * w + x) * 4]);
          }
        }
        let best = sources[0], bestScore = Infinity;
        const consider = (x, y) => {
          if (!valid(x, y)) return;
          let score = 0;
          for (const [dx, dy, p] of known) {
            const q = ((y + dy) * w + x + dx) * 4;
            const r = data[p] - data[q], g = data[p + 1] - data[q + 1], b = data[p + 2] - data[q + 2];
            score += r * r + g * g + b * b;
            if (score >= bestScore) return;
          }
          // Among equally good patches, prefer a near one.
          score += Math.abs(x - tx) + Math.abs(y - ty);
          if (score < bestScore) { bestScore = score; best = y * w + x; }
        };
        // Continue what the neighbours copied, try nearby and random places.
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-3, 0], [3, 0], [0, -3], [0, 3]]) {
          const x = tx + dx, y = ty + dy;
          if (x < 0 || y < 0 || x >= w || y >= h || from[y * w + x] < 0) continue;
          consider(from[y * w + x] % w - dx, ((from[y * w + x] / w) | 0) - dy);
        }
        for (let k = 0; k < 80; k++) {
          consider(tx + Math.round((Math.random() - 0.5) * 100), ty + Math.round((Math.random() - 0.5) * 100));
          const s = sources[(Math.random() * sources.length) | 0];
          consider(s % w, (s / w) | 0);
        }
        for (let reach = 16; reach >= 1; reach >>= 1) {
          for (let k = 0; k < 6; k++) {
            consider(best % w + Math.round((Math.random() * 2 - 1) * reach),
              ((best / w) | 0) + Math.round((Math.random() * 2 - 1) * reach));
          }
        }
        const sx = best % w, sy = (best / w) | 0;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const x = tx + dx, y = ty + dy, i = y * w + x;
            if (x < 0 || y < 0 || x >= w || y >= h || !unknown[i]) continue;
            const s = (sy + dy) * w + sx + dx;
            for (let c = 0; c < 3; c++) data[i * 4 + c] = data[s * 4 + c];
            from[i] = s;
            unknown[i] = 0;
          }
        }
      }
      const next = new Set();
      for (const i of front) {
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const x = i % w + dx, y = ((i / w) | 0) + dy, j = y * w + x;
            if (x >= 0 && y >= 0 && x < w && y < h && unknown[j] && touchesKnown(j)) next.add(j);
          }
        }
      }
      front = [...next];
    }
    return true;
  }

  /** For the rubber: a canvas holding new background where `mask` is set. */
  function inpaint(ctx, area, mask, grow = 2) {
    const { x, y, w, h } = area;
    const hole = dilate(mask, w, h, grow); // soft edges go too
    const image = ctx.getImageData(x, y, w, h);
    const { data } = image;
    const outer = dilate(hole, w, h, 4);
    const ring = [];
    for (let i = 0; i < w * h; i++) if (outer[i] && !hole[i]) ring.push(i);

    const planes = plainBackground(data, ring, w);
    if (planes) {
      for (let i = 0; i < w * h; i++) {
        if (!hole[i]) continue;
        planes.forEach(([a, bx, by], c) => { data[i * 4 + c] = a + bx * (i % w) + by * ((i / w) | 0); });
      }
    } else if (!copyTexture(data, hole, w, h)) {
      return diffuse(ctx, area, hole); // too little around it
    }

    const out = new ImageData(w, h);
    for (let i = 0; i < w * h; i++) if (hole[i]) out.data.set([data[i * 4], data[i * 4 + 1], data[i * 4 + 2], 255], i * 4);
    const patch = document.createElement('canvas');
    patch.width = w;
    patch.height = h;
    patch.getContext('2d').putImageData(out, 0, 0);
    return patch;
  }

  const fontString = s =>
    `${s.italic ? 'italic ' : ''}${s.weight} ${s.size}px "${s.font}", sans-serif`;

  function measure(ctx, text, style) {
    ctx.font = fontString(style);
    ctx.letterSpacing = `${style.spacing || 0}px`;
    ctx.wordSpacing = `${style.wordSpace || 0}px`;
    const m = ctx.measureText(text);
    return {
      left: m.actualBoundingBoxLeft,
      right: m.actualBoundingBoxRight,
      ascent: m.actualBoundingBoxAscent,
      descent: m.actualBoundingBoxDescent,
    };
  }

  /** Font size, baseline and width that make `text` cover the ink bounds. */
  function fit(ctx, text, style, ink) {
    const m = measure(ctx, text, { ...style, size: 100, spacing: 0, wordSpace: 0 });
    const height = m.ascent + m.descent, width = m.left + m.right;
    if (height <= 0 || width <= 0) return null;
    const size = (ink.h / height) * 100;
    return {
      size,
      scaleX: ink.w / (width * size / 100),
      baseline: ink.y + m.ascent * size / 100,
    };
  }

  // Draw a shape (letters) scaled into a fixed grid so two shapes can be compared.
  function normalise(source, sx, sy, sw, sh, gw, gh) {
    const c = document.createElement('canvas');
    c.width = gw;
    c.height = gh;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(source, sx, sy, sw, sh, 0, 0, gw, gh);
    const d = g.getImageData(0, 0, gw, gh).data;
    const out = new Float32Array(gw * gh);
    for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + 3] / 255;
    return out;
  }

  // Average thickness of the strokes: twice the area over the outline length.
  function thickness(on, w, h) {
    let area = 0, edge = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (!on(i)) continue;
        area++;
        edge += (x === 0 || !on(i - 1)) + (x === w - 1 || !on(i + 1)) +
          (y === 0 || !on(i - w)) + (y === h - 1 || !on(i + w));
      }
    }
    return edge ? 2 * area / edge : 0;
  }

  /**
   * Render the original text in every candidate font and rank them by how
   * closely the letter shapes overlap the ones in the image.
   */
  function rankFonts(info, text, fonts) {
    const { area, mask, solid, ink } = info;
    const stroke = thickness(i => solid[i], area.w, area.h);
    const shape = document.createElement('canvas');
    shape.width = area.w;
    shape.height = area.h;
    const img = new ImageData(area.w, area.h);
    for (let i = 0; i < mask.length; i++) if (mask[i]) img.data[i * 4 + 3] = 255;
    shape.getContext('2d').putImageData(img, 0, 0);

    const gh = 48;
    const gw = clamp(Math.round(gh * ink.w / ink.h), 16, 900);
    const target = normalise(shape, ink.x - area.x, ink.y - area.y, ink.w, ink.h, gw, gh);

    const c = document.createElement('canvas');
    const g = c.getContext('2d', { willReadFrequently: true });
    const results = [];
    for (const font of fonts) {
      for (const weight of [400, 700, 500, 300, 900]) {
        for (const italic of [false, true]) {
          const base = measure(g, text, { font, weight, italic, size: 100 });
          const tall = base.ascent + base.descent;
          if (tall <= 0) continue;
          // Render at the size found in the image and harden the edges, so
          // stroke thickness is compared like with like.
          const style = { font, weight, italic, size: 100 * ink.h / tall };
          const m = measure(g, text, style);
          const w = Math.ceil(m.left + m.right), h = Math.ceil(m.ascent + m.descent);
          if (w <= 0 || h <= 0 || w > 8000) continue;
          c.width = w;
          c.height = h;
          g.font = fontString(style);
          g.fillText(text, m.left, m.ascent);
          const pixels = g.getImageData(0, 0, w, h);
          const heavy = thickness(i => pixels.data[i * 4 + 3] > 127, w, h);
          for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] = pixels.data[i] > 110 ? 255 : 0;
          g.putImageData(pixels, 0, 0);
          const cand = normalise(c, 0, 0, w, h, gw, gh);
          let both = 0, either = 0;
          for (let i = 0; i < cand.length; i++) {
            both += Math.min(cand[i], target[i]);
            either += Math.max(cand[i], target[i]);
          }
          const stretch = (ink.w / ink.h) / (w / h);
          const wrongWeight = heavy && stroke ? Math.abs(Math.log(heavy / stroke)) : 0;
          const score = both / (either || 1) - 0.35 * Math.abs(Math.log(stretch)) - 0.35 * wrongWeight -
            (weight > 500 ? 0.04 : 0); // when in doubt, it is not bold
          results.push({ font, weight, italic, score });
        }
      }
    }
    return results.sort((a, b) => b.score - a.score);
  }

  const heavier = style => ({ ...style, weight: style.weight >= 600 ? 900 : 700 });

  // How much ink a sample takes, to tell which weights a font really has.
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  probe.canvas.width = 400;
  probe.canvas.height = 80;
  function inkOf(style, weight) {
    probe.clearRect(0, 0, 400, 80);
    probe.font = fontString({ ...style, weight, size: 48 });
    probe.fillText('Hamburg 25', 4, 60);
    const d = probe.getImageData(0, 0, 400, 80).data;
    let sum = 0;
    for (let i = 3; i < d.length; i += 4) sum += d[i];
    return sum;
  }

  /**
   * Most fonts lack some weights and would show no change. Returns the weight
   * to ask the font for, and the outline to add (or cut away) as a share of size.
   */
  function face(style) {
    const weight = Number(style.weight);
    const ink = w => inkOf(style, w);
    const same = (a, b) => Math.abs(ink(a) - ink(b)) < ink(b) * 0.03;
    if (weight === 300 && same(300, 400)) return { weight: 400, extra: -0.014 };
    if (weight === 500 && same(500, 400)) return { weight: 400, extra: 0.011 };
    if (weight === 600 && same(600, 700)) {
      return same(500, 400) ? { weight: 400, extra: 0.022 } : { weight: 500, extra: 0.011 };
    }
    if (weight >= 800 && same(weight, 700)) return { weight: 700, extra: weight === 800 ? 0.013 : 0.027 };
    if (weight === 900 && same(900, 800)) return { weight: 800, extra: 0.013 };
    return { weight, extra: 0 };
  }

  /** Write one piece of text, with the outline or thinning the style needs. */
  function write(ctx, text, x, y, style, extra) {
    const outline = style.stroke / style.scaleX + Math.max(0, extra) * style.size;
    if (extra >= 0) {
      ctx.fillText(text, x, y);
      if (outline > 0) { ctx.lineWidth = outline; ctx.strokeText(text, x, y); }
      return;
    }
    // Thinner than the font goes: trim the edges on a separate layer.
    const layer = document.createElement('canvas');
    layer.width = ctx.canvas.width;
    layer.height = ctx.canvas.height;
    const g = layer.getContext('2d');
    g.setTransform(ctx.getTransform());
    for (const key of ['font', 'letterSpacing', 'wordSpacing', 'fillStyle', 'lineJoin']) g[key] = ctx[key];
    g.fillText(text, x, y);
    g.globalCompositeOperation = 'destination-out';
    g.lineWidth = -extra * style.size;
    g.strokeText(text, x, y);
    ctx.save();
    ctx.resetTransform();
    ctx.drawImage(layer, 0, 0);
    ctx.restore();
  }

  // The stretches of a line that are all bold or all not, with their widths.
  function runs(ctx, line, style, bold, offset) {
    const list = [];
    for (let i = 0; i < line.length; i++) {
      const on = !!bold[offset + i], last = list[list.length - 1];
      if (last && last.bold === on) last.text += line[i];
      else list.push({ text: line[i], bold: on });
    }
    for (const run of list) {
      run.style = run.bold ? heavier(style) : style;
      measure(ctx, run.text, run.style);
      run.width = ctx.measureText(run.text).width;
    }
    return list;
  }
  const total = list => list.reduce((sum, run) => sum + run.width, 0);
  const offsets = lines => lines.map((_, n) => lines.slice(0, n).join('\n').length + (n ? 1 : 0));

  // Bounds leave out spaces at either end, so those are measured separately.
  function spaced(ctx, line, style) {
    const core = line.trim();
    const m = measure(ctx, core, style);
    const blank = ctx.measureText(' ').width;
    return {
      core, m,
      lead: (line.length - line.trimStart().length) * blank,
      trail: (line.length - line.trimEnd().length) * blank,
    };
  }

  /** Width of the longest new line when drawn with the font. */
  function textWidth(ctx, region) {
    ctx.save();
    const style = { ...region.style, weight: face(region.style).weight };
    const lines = region.newText.split('\n'), starts = offsets(lines);
    const width = Math.max(0, ...lines.map((line, n) => {
      if (region.bold?.some(Boolean)) {
        return total(runs(ctx, line, style, region.bold, starts[n])) * style.scaleX;
      }
      const { m, lead, trail } = spaced(ctx, line, style);
      return (m.left + m.right + lead + trail) * style.scaleX;
    }));
    ctx.restore();
    return width;
  }

  /**
   * How far the text may grow to each side before it would hit a button edge,
   * a shape, other text or the side of the image.
   */
  function room(ctx, info, patch) {
    const { area, ink } = info;
    const W = ctx.canvas.width;
    const strip = document.createElement('canvas');
    strip.width = W;
    strip.height = ink.h;
    const g = strip.getContext('2d', { willReadFrequently: true });
    g.drawImage(ctx.canvas, 0, -ink.y);
    g.drawImage(patch, area.x, area.y - ink.y); // with the old letters erased
    const d = g.getImageData(0, 0, W, ink.h).data;
    const reach = (from, step) => {
      let x = from;
      while (x + step >= 0 && x + step < W) {
        let changed = 0;
        for (let y = 0; y < ink.h; y++) {
          const a = (y * W + x) * 4, b = a + step * 4;
          if (Math.max(Math.abs(d[a] - d[b]), Math.abs(d[a + 1] - d[b + 1]), Math.abs(d[a + 2] - d[b + 2])) > 40) changed++;
        }
        if (changed > ink.h * 0.15) break;
        x += step;
      }
      return x;
    };
    return { left: reach(ink.x, -1), right: reach(ink.x + ink.w - 1, 1) + 1 };
  }

  /** Draw the replacement text for one region. */
  function drawText(ctx, region) {
    const { info, fitted, newText } = region;
    const { weight, extra } = face(region.style);
    const style = { ...region.style, weight };
    const lines = newText.split('\n');
    const { ink } = info;
    const anchor = { left: ink.x, center: ink.x + ink.w / 2, right: ink.x + ink.w }[style.align];
    ctx.save();
    ctx.translate(anchor + style.dx, fitted.baseline + style.dy);
    ctx.rotate(style.angle * Math.PI / 180);
    ctx.scale(region.shrink, region.shrink);
    ctx.scale(style.scaleX, 1);
    ctx.fillStyle = ctx.strokeStyle = style.color;
    ctx.lineJoin = 'round';
    if (style.blur) ctx.filter = `blur(${style.blur}px)`;
    const starts = offsets(lines);
    lines.forEach((line, n) => {
      if (region.bold?.some(Boolean)) {
        const list = runs(ctx, line, style, region.bold, starts[n]);
        let x = -total(list) * { left: 0, center: 0.5, right: 1 }[style.align];
        for (const run of list) {
          measure(ctx, run.text, run.style);
          write(ctx, run.text, x, n * style.size * 1.2, style, run.bold ? 0 : extra);
          x += run.width;
        }
        return;
      }
      const { core, m, lead, trail } = spaced(ctx, line, style);
      if (!core) return;
      const x = {
        left: m.left + lead,
        center: (m.left - m.right + lead - trail) / 2,
        right: -m.right - trail,
      }[style.align];
      const y = n * style.size * 1.2;
      write(ctx, core, x, y, style, extra);
    });
    ctx.restore();
  }

  return { heavier, analyze, erasePatch, inpaint, rankFonts, fit, drawText, fontString, textWidth, room };
})();
