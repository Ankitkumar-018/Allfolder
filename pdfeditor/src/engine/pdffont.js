// Reads a PDF font dictionary so that new text can be written with the very same font.

const isNull = (o) => !o || o.isNull();

function hexToString(hex) {
  let out = '';
  for (let i = 0; i + 3 < hex.length; i += 4) out += String.fromCharCode(parseInt(hex.slice(i, i + 4), 16));
  if (hex.length === 2) out = String.fromCharCode(parseInt(hex, 16));
  return out;
}

/** Parse a ToUnicode CMap into Map<unicode string, {code, bytes}>. */
export function parseToUnicode(cmap) {
  const map = new Map();
  const add = (uni, code, bytes) => {
    if (uni && !map.has(uni)) map.set(uni, { code, bytes });
  };
  for (const [, body] of cmap.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const [, src, dst] of body.matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F\s]*)>/g)) {
      add(hexToString(dst.replace(/\s/g, '')), parseInt(src, 16), src.length / 2);
    }
  }
  for (const [, body] of cmap.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    const re = /<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(<[0-9a-fA-F]*>|\[[^\]]*\])/g;
    for (const [, lo, hi, dst] of body.matchAll(re)) {
      const start = parseInt(lo, 16);
      const end = Math.min(parseInt(hi, 16), start + 65535);
      const list = dst.startsWith('[') ? [...dst.matchAll(/<([0-9a-fA-F]*)>/g)].map((m) => m[1]) : null;
      const base = list ? '' : hexToString(dst.slice(1, -1));
      for (let c = start; c <= end; c++) {
        const uni = list
          ? hexToString(list[c - start] || '')
          : base.slice(0, -1) + String.fromCharCode(base.charCodeAt(base.length - 1) + c - start);
        add(uni, c, lo.length / 2);
      }
    }
  }
  return map;
}

function readWidths(dict, composite) {
  const widths = new Map();
  let fallback = null;
  if (composite) {
    const desc = dict.get('DescendantFonts').get(0);
    fallback = isNull(desc.get('DW')) ? 1000 : desc.get('DW').asNumber();
    const w = desc.get('W');
    if (!isNull(w)) {
      for (let i = 0; i < w.length; ) {
        const first = w.get(i).asNumber();
        const next = w.get(i + 1);
        if (next.isArray()) {
          for (let j = 0; j < next.length; j++) widths.set(first + j, next.get(j).asNumber());
          i += 2;
        } else {
          const width = w.get(i + 2).asNumber();
          for (let c = first; c <= next.asNumber(); c++) widths.set(c, width);
          i += 3;
        }
      }
    }
  } else {
    const w = dict.get('Widths');
    if (!isNull(w)) {
      const first = dict.get('FirstChar').asNumber();
      for (let i = 0; i < w.length; i++) widths.set(first + i, w.get(i).asNumber());
    }
  }
  return { widths, fallback };
}

/** Returns an encoder for the font, or null when it cannot be reused safely. */
export function describeFont(dict) {
  const subtype = dict.get('Subtype').asName();
  if (subtype === 'Type3') return null;
  const composite = subtype === 'Type0';
  let map = new Map();
  const toUnicode = dict.get('ToUnicode');
  if (!isNull(toUnicode) && toUnicode.isStream()) map = parseToUnicode(toUnicode.readStream().asString());

  if (!composite) {
    const enc = dict.get('Encoding');
    const encName = isNull(enc) ? '' : enc.isName() ? enc.asName() : '';
    const subset = /^[A-Z]{6}\+/.test(dict.get('BaseFont').asName());
    // Non-subset Latin fonts contain the whole printable range.
    if (!subset && (encName === 'WinAnsiEncoding' || (!map.size && isNull(enc)))) {
      for (let c = 32; c < 256; c++) {
        if (c >= 127 && c < 160) continue;
        const ch = String.fromCharCode(c);
        if (!map.has(ch)) map.set(ch, { code: c, bytes: 1 });
      }
    }
  }
  if (!map.size) return null;

  const { widths, fallback } = readWidths(dict, composite);
  return {
    has: (ch) => map.has(ch),
    hex(ch) {
      const { code, bytes } = map.get(ch);
      return code.toString(16).padStart(composite ? 4 : bytes * 2, '0');
    },
    /** Advance width in em units, or null when unknown. */
    width(ch) {
      const entry = map.get(ch);
      if (!entry) return null;
      const w = widths.get(entry.code) ?? fallback;
      return w == null ? null : w / 1000;
    },
  };
}

/** Every font reachable from a page, including those inside form XObjects. */
export function collectFonts(resources, out = [], seen = new Set()) {
  if (isNull(resources)) return out;
  const fonts = resources.get('Font');
  if (!isNull(fonts)) {
    fonts.forEach((ref) => {
      const base = ref.get('BaseFont');
      if (!isNull(base)) out.push({ name: base.asName(), ref });
    });
  }
  const xobjects = resources.get('XObject');
  if (!isNull(xobjects)) {
    xobjects.forEach((x) => {
      const id = x.isIndirect() ? x.asIndirect() : null;
      if (id !== null && seen.has(id)) return;
      seen.add(id);
      if (!isNull(x.get('Resources'))) collectFonts(x.get('Resources'), out, seen);
    });
  }
  return out;
}
