import { h, modal, drag } from './ui.js';
import script from '@expo-google-fonts/dancing-script/400Regular/DancingScript_400Regular.ttf?url';

const W = 560;
const H = 200;
const font = new FontFace('Signature', `url(${script})`);
document.fonts.add(font);

/** Crop a canvas to its ink and return it as a PNG with its size, or null if blank. */
function trimmed(canvas) {
  const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
  let x0 = canvas.width, y0 = canvas.height, x1 = -1, y1 = -1;
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      if (data[(y * canvas.width + x) * 4 + 3] > 8) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
    }
  }
  if (x1 < 0) return null;
  const out = h('canvas', { width: x1 - x0 + 1, height: y1 - y0 + 1 });
  out.getContext('2d').drawImage(canvas, -x0, -y0);
  return { url: out.toDataURL('image/png'), width: out.width, height: out.height };
}

export function createSignature() {
  return modal('Add a signature', (close) => {
    const canvas = h('canvas', { width: W * 2, height: H * 2, class: 'sigpad' });
    const ctx = canvas.getContext('2d');
    const ink = h('input', { type: 'color', value: '#10246b', title: 'Ink colour' });
    const typed = h('input', { type: 'text', placeholder: '…or type your name' });
    const clear = () => ctx.clearRect(0, 0, canvas.width, canvas.height);

    canvas.addEventListener('pointerdown', (e) => {
      if (typed.value) { typed.value = ''; clear(); }
      const rect = canvas.getBoundingClientRect();
      const point = (ev) => [((ev.clientX - rect.left) * canvas.width) / rect.width, ((ev.clientY - rect.top) * canvas.height) / rect.height];
      let last = point(e);
      Object.assign(ctx, { strokeStyle: ink.value, lineWidth: 5, lineCap: 'round', lineJoin: 'round' });
      drag(e, (_x, _y, ev) => {
        const next = point(ev);
        ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...next); ctx.stroke();
        last = next;
      });
    });

    const drawTyped = async () => {
      await font.load();
      clear();
      ctx.fillStyle = ink.value;
      ctx.font = '120px Signature';
      ctx.textBaseline = 'middle';
      ctx.fillText(typed.value, 30, H, canvas.width - 60);
    };
    typed.addEventListener('input', drawTyped);
    ink.addEventListener('input', () => typed.value && drawTyped());

    return h('div', { class: 'dialog-body' },
      canvas,
      h('div', { class: 'row' }, typed, ink),
      h('div', { class: 'row end' },
        h('button', { onclick: () => { typed.value = ''; clear(); } }, 'Clear'),
        h('button', { class: 'primary', onclick: () => close(trimmed(canvas)) }, 'Use signature'),
      ),
    );
  });
}
