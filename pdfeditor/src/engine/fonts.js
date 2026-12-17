// Look-alike fonts, used only when the PDF's own font cannot draw the new text.
export const FAMILIES = {
  Arimo: { label: 'Arial / Helvetica', pkg: 'arimo', file: 'Arimo' },
  Tinos: { label: 'Times New Roman', pkg: 'tinos', file: 'Tinos' },
  Cousine: { label: 'Courier / Mono', pkg: 'cousine', file: 'Cousine' },
  Carlito: { label: 'Calibri', pkg: 'carlito', file: 'Carlito' },
  Caladea: { label: 'Cambria', pkg: 'caladea', file: 'Caladea' },
  Roboto: { label: 'Roboto', pkg: 'roboto', file: 'Roboto' },
  OpenSans: { label: 'Open Sans', pkg: 'open-sans', file: 'OpenSans' },
  Lato: { label: 'Lato', pkg: 'lato', file: 'Lato' },
  Montserrat: { label: 'Montserrat', pkg: 'montserrat', file: 'Montserrat' },
};

export function fontPath(family, bold, italic) {
  const f = FAMILIES[family] || FAMILIES.Arimo;
  const style = (bold ? '700Bold' : '400Regular') + (italic ? '_Italic' : '');
  return `${f.pkg}/${style}/${f.file}_${style}.ttf`;
}

export function matchFamily(name, { serif, mono } = {}) {
  const n = name.toLowerCase().replace(/^[a-z]{6}\+/, '').replace(/[^a-z]/g, '');
  const rules = [
    [/calibri|carlito/, 'Carlito'], [/cambria|caladea/, 'Caladea'],
    [/roboto(?!mono)/, 'Roboto'], [/opensans/, 'OpenSans'], [/^lato/, 'Lato'], [/montserrat/, 'Montserrat'],
    [/courier|consolas|mono|menlo|cousine/, 'Cousine'],
    [/arial|helvetica|arimo|liberationsans|nimbussan/, 'Arimo'],
    [/times|tinos|liberationserif|nimbusrom|georgia|garamond|cmr\d*$/, 'Tinos'],
  ];
  for (const [re, family] of rules) if (re.test(n)) return family;
  return mono ? 'Cousine' : serif ? 'Tinos' : 'Arimo';
}
