// Cuts the real letters out of the image and writes new text with them, so the
// look is the original's. A matched font is used only for letters not found.
const Glyphs = (() => {
  const segmenter = new Intl.Segmenter();
  // Letters in these scripts stand apart. Others (Devanagari, Arabic, ...) join,
  // so for them a whole word is the smallest piece that can be reused.
  const SEPARATE = /^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Common}\p{Script=Inherited}]+$/u;
  const unitsOf = word => (SEPARATE.test(word) ? [...segmenter.segment(word)].map(s => s.segment) : [word]);
  const wordsOf = text => text.split(/\s+/).filter(Boolean);
  const median = list => (list.length ? [...list].sort((a, b) => a - b)[list.length >> 1] : null);

  /** Letter pixels with transparency, so they can be placed on any background. */
  function liftInk(ctx, region) {
    const { x, y, w, h } = region.info.area;
    const image = ctx.getImageData(x, y, w, h).data;
    const background = region.patch.getContext('2d').getImageData(0, 0, w, h).data;
    const color = [1, 3, 5].map(i => parseInt(region.info.color.slice(i, i + 2), 16));
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let p = 0; p < rgba.length; p += 4) {
      if (!background[p + 3]) continue; // not part of the erased letters
      let dot = 0, length = 0;
      for (let c = 0; c < 3; c++) {
        const d = color[c] - background[p + c];
        dot += (image[p + c] - background[p + c]) * d;
        length += d * d;
      }
      const a = Math.min(1, dot / (length || 1));
      if (a < 0.06) continue;
      for (let c = 0; c < 3; c++) rgba[p + c] = (image[p + c] - (1 - a) * background[p + c]) / a;
      rgba[p + 3] = a * 255;
    }
    return { rgba, w, h };
  }

  /** Connected blobs of solid ink; soft edge pixels join the blob beside them. */
  function blobs({ rgba, w, h }) {
    const label = new Int32Array(w * h);
    const list = [];
    for (let start = 0; start < w * h; start++) {
      if (label[start] || rgba[start * 4 + 3] < 90) continue;
      const id = list.length + 1, pixels = [start];
      label[start] = id;
      for (let n = 0; n < pixels.length; n++) {
        const cx = pixels[n] % w, cy = (pixels[n] / w) | 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = cx + dx, ny = cy + dy, i = ny * w + nx;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
            if (!label[i] && rgba[i * 4 + 3] >= 90) { label[i] = id; pixels.push(i); }
          }
        }
      }
      list.push(pixels);
    }
    let edge = list.flat();
    for (let ring = 0; ring < 2; ring++) {
      const next = [];
      for (const i of edge) {
        for (const n of [i - 1, i + 1, i - w, i + w]) {
          if (n < 0 || n >= w * h || label[n] || !rgba[n * 4 + 3]) continue;
          label[n] = label[i];
          list[label[i] - 1].push(n);
          next.push(n);
        }
      }
      edge = next;
    }
    return list;
  }

  /** Where each letter of `text` should be, guided by the matched font. */
  function expected(ctx, text, style, list, w) {
    const words = wordsOf(text);
    const columns = new Array(w).fill(0);
    for (const pixels of list) for (const i of pixels) columns[i % w]++;
    const first = columns.findIndex(v => v > 0);
    let last = w - 1;
    while (last > first && !columns[last]) last--;

    // Spaces between words: the empty stretch that best agrees in width and
    // place with where the font puts each space.
    const gaps = [];
    for (let x = first; x <= last; x++) {
      if (columns[x]) continue;
      let end = x;
      while (!columns[end]) end++;
      gaps.push([x, end]);
      x = end;
    }
    ctx.font = Engine.fontString(style);
    ctx.letterSpacing = '0px';
    const line = words.join(' ');
    const full = ctx.measureText(line).width || 1;
    const breaks = [];
    let used = -1;
    for (let n = 1; n < words.length; n++) {
      const before = words.slice(0, n).join(' ');
      const want = first + (last - first) *
        (ctx.measureText(before).width + ctx.measureText(' ').width / 2) / full;
      let best = null, bestScore = -Infinity;
      gaps.forEach((gap, k) => {
        const off = Math.abs((gap[0] + gap[1]) / 2 - want);
        const score = gap[1] - gap[0] - off * 0.3;
        if (k > used && off < style.size * 0.3 && score > bestScore) { best = k; bestScore = score; }
      });
      if (best === null) breaks.push([Math.round(want), Math.round(want)]); // words overlap
      else { breaks.push(gaps[best]); used = best; }
    }

    const slots = [];
    words.forEach((word, n) => {
      const from = n ? breaks[n - 1][1] : first;
      const to = n < breaks.length ? breaks[n][0] : last + 1;
      const whole = ctx.measureText(word);
      const origin = -whole.actualBoundingBoxLeft;
      const scale = (to - from) / (whole.actualBoundingBoxRight - origin || 1);
      let prefix = '';
      unitsOf(word).forEach(unit => {
        const pen = ctx.measureText(prefix).width;
        const m = ctx.measureText(unit);
        prefix += unit;
        const at = x => from + (pen + x - origin) * scale;
        slots.push({
          char: unit, word: n, pixels: [],
          start: at(-m.actualBoundingBoxLeft), end: at(m.actualBoundingBoxRight),
        });
      });
    });
    return { slots, columns };
  }

  /** Split the line's ink into one small picture per letter. */
  function extract(ctx, region) {
    if (!region.oldText.trim()) return [];
    const ink = liftInk(ctx, region);
    const list = blobs(ink);
    if (!list.length) return [];
    const plan = expected(ctx, region.oldText, region.style, list, ink.w);
    const { slots, columns } = plan;
    const { w } = ink;
    const centre = s => (s.start + s.end) / 2;
    const nearest = x => slots.reduce((a, b) => (Math.abs(centre(b) - x) < Math.abs(centre(a) - x) ? b : a));

    for (const pixels of list) {
      let x0 = w, x1 = 0, sum = 0;
      for (const i of pixels) { const x = i % w; x0 = Math.min(x0, x); x1 = Math.max(x1, x); sum += x; }
      const covered = slots.filter(s => {
        const margin = (s.end - s.start) * 0.2;
        return centre(s) > x0 + margin && centre(s) < x1 - margin;
      });
      if (covered.length < 2) {
        const target = nearest(sum / pixels.length);
        for (const i of pixels) target.pixels.push(i);
        continue;
      }
      // Touching letters: cut where the ink is thinnest near each boundary.
      const cuts = covered.slice(1).map((s, k) => {
        const reach = Math.min(s.end - s.start, covered[k].end - covered[k].start) * 0.3;
        const edge = (covered[k].end + s.start) / 2;
        let best = Math.round(edge);
        for (let x = Math.round(edge - reach); x <= edge + reach; x++) {
          if (columns[x] < columns[best]) best = x;
        }
        return best;
      });
      for (const i of pixels) covered[cuts.filter(c => i % w >= c).length].pixels.push(i);
      for (const s of covered) (s.joined ??= []).push(...covered.filter(o => o !== s).map(o => slots.indexOf(o)));
    }

    const { area } = region.info;
    return slots.map(slot => {
      if (!slot.pixels.length) return { char: slot.char, word: slot.word, canvas: null };
      let x0 = w, x1 = 0, y0 = ink.h, y1 = 0;
      for (const i of slot.pixels) {
        const x = i % w, y = (i / w) | 0;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      const canvas = document.createElement('canvas');
      canvas.width = x1 - x0 + 1;
      canvas.height = y1 - y0 + 1;
      const data = new ImageData(canvas.width, canvas.height);
      for (const i of slot.pixels) {
        const to = (((i / w) | 0) - y0) * canvas.width + (i % w) - x0;
        data.data.set(ink.rgba.subarray(i * 4, i * 4 + 4), to * 4);
      }
      canvas.getContext('2d').putImageData(data, 0, 0);
      // A piece far from its expected width was probably cut wrongly.
      const ratio = canvas.width / (slot.end - slot.start);
      const trusted = !/^[\p{L}\p{N}]$/u.test(slot.char) || /^[iIl1j!|.]$/.test(slot.char) ||
        (ratio > 0.4 && ratio < 1.6);
      return {
        char: slot.char, word: slot.word, canvas, trusted, ratio, joined: slot.joined,
        x: area.x + x0, top: area.y + y0 - region.fitted.baseline,
        color: region.info.color,
      };
    });
  }

  /** Ink-to-ink distance the font would leave between letter a and letter b. */
  function fontGap(ctx, style, a, b, space) {
    ctx.save();
    ctx.font = Engine.fontString(style);
    ctx.letterSpacing = '0px';
    const first = ctx.measureText(a), second = ctx.measureText(b);
    const advance = ctx.measureText(a + (space ? ' ' : '') + b).width - second.width;
    ctx.restore();
    return (advance - second.actualBoundingBoxLeft - first.actualBoundingBoxRight) * style.scaleX;
  }

  /** Extra outline needed for the font to be as heavy as the original letters. */
  function heaviness(glyphs, style) {
    let original = 0, font = 0, edge = 0;
    const c = document.createElement('canvas');
    const g = c.getContext('2d', { willReadFrequently: true });
    for (const glyph of glyphs) {
      if (!glyph.canvas || !glyph.trusted || glyph.joined) continue;
      const { width, height } = glyph.canvas;
      const data = glyph.canvas.getContext('2d').getImageData(0, 0, width, height).data;
      for (let i = 3; i < data.length; i += 4) original += data[i] / 255;
      // The same letter in the font, at the same size.
      g.font = Engine.fontString(style);
      const m = g.measureText(glyph.char);
      c.width = Math.ceil((m.actualBoundingBoxLeft + m.actualBoundingBoxRight) * style.scaleX) + 4;
      c.height = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + 4;
      g.font = Engine.fontString(style);
      g.translate(2 + m.actualBoundingBoxLeft * style.scaleX, 2 + m.actualBoundingBoxAscent);
      g.scale(style.scaleX, 1);
      g.fillText(glyph.char, 0, 0);
      const drawn = g.getImageData(0, 0, c.width, c.height).data;
      const solid = (x, y) => x >= 0 && y >= 0 && x < c.width && y < c.height && drawn[(y * c.width + x) * 4 + 3] > 127;
      for (let y = 0; y < c.height; y++) {
        for (let x = 0; x < c.width; x++) {
          font += drawn[(y * c.width + x) * 4 + 3] / 255;
          if (solid(x, y) && !(solid(x - 1, y) && solid(x + 1, y) && solid(x, y - 1) && solid(x, y + 1))) edge++;
        }
      }
    }
    const extra = edge ? 2 * (original - font) / edge : 0;
    return extra > 0.2 ? Math.min(extra, style.size * 0.02) : 0;
  }

  function library(ctx, region) {
    const glyphs = extract(ctx, region);
    // How much looser or tighter the original is set than the plain font.
    const inWord = [], between = [];
    for (let i = 1; i < glyphs.length; i++) {
      const a = glyphs[i - 1], b = glyphs[i];
      if (!a.canvas || !b.canvas || !a.trusted || !b.trusted) continue;
      const space = a.word !== b.word;
      const extra = b.x - (a.x + a.canvas.width) -
        fontGap(ctx, region.style, a.char.slice(-1), b.char[0], space);
      (space ? between : inWord).push(extra);
    }
    const tracking = median(inWord) ?? 0;
    return {
      glyphs,
      tracking,
      embolden: heaviness(glyphs, region.style),
      spaceTracking: median(between) ?? tracking,
      size: region.style.size,
      scaleX: region.style.scaleX,
      spacing: region.style.spacing,
    };
  }

  // Pair up the unchanged letters (longest common subsequence).
  function align(before, after) {
    const n = before.length, m = after.length;
    const t = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        t[i][j] = before[i] === after[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
      }
    }
    const pairs = new Map();
    for (let i = 0, j = 0; i < n && j < m;) {
      if (before[i] === after[j]) pairs.set(j++, i++);
      else if (t[i + 1][j] >= t[i][j + 1]) i++;
      else j++;
    }
    return pairs;
  }

  /**
   * Decide what to draw for each letter of the new text. Letters are only taken
   * from the line being edited: another line may look alike yet use a
   * different font, and one borrowed letter stands out.
   */
  function plan(region) {
    const own = region.lib.glyphs;
    // `extra` counts the spaces typed beyond the usual one between words.
    let offset = 0; // of the line within the text, to look up bold letters
    const lines = region.newText.split('\n').map(line => {
      const units = [...line.matchAll(/(\s*)(\S+)/g)].flatMap((found, n) => {
        const [, gap, word] = found;
        let at = offset + found.index + gap.length;
        return unitsOf(word).map((char, k) => {
          const unit = { char, word: n, bold: !!region.bold?.[at], extra: k ? 0 : Math.max(0, gap.length - (n ? 1 : 0)) };
          at += char.length;
          return unit;
        });
      });
      offset += line.length + 1;
      return units;
    });
    const flat = lines.flat();
    const pairs = align(own.map(g => g.char), flat.map(u => u.char));
    const usable = g => g.canvas && g.trusted && !g.joined;
    const cleanest = (list, char) => list.filter(g => g.char === char && usable(g))
      .sort((a, b) => Math.abs(a.ratio - 1) - Math.abs(b.ratio - 1))[0];
    const moved = new Map([...pairs].map(([to, from]) => [from, to]));
    const missing = [];
    flat.forEach((unit, j) => {
      const i = pairs.get(j), same = own[i];
      // Is original letter k still in the same place relative to this one?
      const kept = k => moved.get(k) === j + (k - i);
      // A cut or doubtful piece looks right only beside its old neighbours.
      const fits = same?.canvas && (same.joined ? same.joined.every(kept)
        : same.trusted || ((i === 0 || kept(i - 1)) && (i === own.length - 1 || kept(i + 1))));
      unit.glyph = (fits && same) || cleanest(own, unit.char) || cleanest(region.donor ?? [], unit.char);
      unit.index = fits ? i : null;
      if (!unit.glyph) missing.push(unit.char);
    });
    // Never mix image letters and font letters inside changed text: the two look
    // different side by side. Words left as they were keep their own pixels.
    const oldWords = [];
    own.forEach((g, i) => (oldWords[g.word] ??= []).push(i));
    const taken = new Set(), changed = [];
    for (const units of lines) {
      for (const n of new Set(units.map(u => u.word))) {
        const word = units.filter(u => u.word === n);
        const text = word.map(u => u.char).join('');
        const same = oldWords.findIndex((ids, k) => !taken.has(k) &&
          ids.map(i => own[i].char).join('') === text && ids.every(i => own[i].canvas));
        if (same < 0) { changed.push(...word); continue; }
        taken.add(same);
        word.forEach((u, k) => { u.index = oldWords[same][k]; u.glyph = own[u.index]; });
      }
    }
    const absent = changed.filter(u => !u.glyph).map(u => u.char);
    if (absent.length) changed.forEach(u => { u.glyph = null; u.index = null; });
    return { lines, missing: [...new Set(absent)] };
  }

  function tinted(glyph, color) {
    if (color === glyph.color) return glyph.canvas;
    const c = document.createElement('canvas');
    c.width = glyph.canvas.width;
    c.height = glyph.canvas.height;
    const g = c.getContext('2d');
    g.drawImage(glyph.canvas, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    return c;
  }

  /** Position every letter of the new text; `width` is that of the longest line. */
  function layout(ctx, region) {
    const { style, lib } = region;
    const sx = style.size / lib.size * style.scaleX / lib.scaleX;
    ctx.save();
    ctx.font = Engine.fontString(style);
    ctx.letterSpacing = `${style.spacing}px`;
    let width = 0;
    const blank = ctx.measureText(' ').width * style.scaleX + style.wordSpace;
    const typed = region.newText.split('\n');
    const lines = plan(region).lines.map((units, n) => {
      // Neighbouring letters with no original are drawn as one run of text.
      const items = [];
      for (const unit of units) {
        const prev = items[items.length - 1];
        if (!unit.glyph && prev && !prev.glyph && prev.word === unit.word && prev.bold === unit.bold) prev.char += unit.char;
        else items.push({ ...unit });
      }
      let x = 0, previous = null;
      for (const item of items) {
        if (previous) {
          const a = previous.glyph, b = item.glyph;
          const neighbours = previous.index != null && item.index === previous.index + 1;
          const space = previous.word !== item.word;
          // Unchanged neighbours keep their exact gap; new pairs follow the
          // font, adjusted by the original's tracking.
          const gap = neighbours
            ? (b.x - (a.x + a.canvas.width)) * sx
            : fontGap(ctx, style, [...previous.char].pop(), [...item.char][0], space) +
              (previous.glyph && item.glyph ? (space ? lib.spaceTracking : lib.tracking) * sx : 0);
          x += gap + style.spacing - lib.spacing + (space ? style.wordSpace : 0);
        }
        x += item.extra * blank;
        if (item.glyph) {
          // Letters from the image are made bold by thickening them.
          item.thicken = item.bold ? style.size * 0.04 : 0;
          item.width = item.glyph.canvas.width * sx + item.thicken;
        } else {
          ctx.font = Engine.fontString(item.bold ? Engine.heavier(style) : style);
          const m = ctx.measureText(item.char);
          item.left = m.actualBoundingBoxLeft * style.scaleX;
          item.width = item.left + m.actualBoundingBoxRight * style.scaleX;
        }
        item.at = x;
        x += item.width;
        previous = item;
      }
      x += (typed[n].length - typed[n].trimEnd().length) * blank; // spaces at the end
      width = Math.max(width, x);
      return { items, width: x };
    });
    ctx.restore();
    return { lines, width };
  }

  function draw(ctx, region) {
    const { style, lib, info, fitted } = region;
    const sy = style.size / lib.size, sx = sy * style.scaleX / lib.scaleX;
    const { ink } = info;
    const anchor = { left: ink.x, center: ink.x + ink.w / 2, right: ink.x + ink.w }[style.align];
    const { lines } = layout(ctx, region);

    ctx.save();
    ctx.translate(anchor + style.dx, fitted.baseline + style.dy);
    ctx.rotate(style.angle * Math.PI / 180);
    ctx.scale(region.shrink, region.shrink);
    if (style.blur) ctx.filter = `blur(${style.blur}px)`;
    ctx.font = Engine.fontString(style);
    ctx.letterSpacing = `${style.spacing}px`;

    lines.forEach(({ items, width }, n) => {
      // Start and end exactly where the original line did, including soft edges.
      const first = lib.glyphs[0], last = lib.glyphs[lib.glyphs.length - 1];
      const lead = first?.canvas ? (first.x - ink.x) * sx : 0;
      const trail = last?.canvas ? (last.x + last.canvas.width - (ink.x + ink.w)) * sx : 0;
      const offset = { left: lead, center: -width / 2 + (lead + trail) / 2, right: -width + trail }[style.align];
      const y = n * style.size * 1.2;
      for (const item of items) {
        const g = item.glyph;
        if (g) {
          for (const part of item.thicken ? [0, 0.5, 1] : [0]) {
            ctx.drawImage(tinted(g, style.color), offset + item.at + part * item.thicken, y + g.top * sy,
              item.width - item.thicken, g.canvas.height * sy);
          }
          continue;
        }
        ctx.save();
        ctx.translate(offset + item.at + item.left, y);
        ctx.scale(style.scaleX, 1);
        ctx.fillStyle = style.color;
        ctx.font = Engine.fontString(item.bold ? Engine.heavier(style) : style);
        ctx.fillText(item.char, 0, 0);
        if (lib.embolden) {
          ctx.strokeStyle = style.color;
          ctx.lineJoin = 'round';
          ctx.lineWidth = lib.embolden * sy / style.scaleX;
          ctx.strokeText(item.char, 0, 0);
        }
        ctx.restore();
      }
    });
    ctx.restore();
  }

  return { library, plan, layout, draw, liftInk };
})();
