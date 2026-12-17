// "Add image": pictures (a logo, a signature, a photo) placed on top of the
// image. They can be moved and resized until the rubber or a scan merges them.
const Pictures = (() => {
  let list = [], picked = null;

  // Show or hide the side panel, and keep its size controls up to date.
  function remaining() {
    $('picturePanel').hidden = !picked || Scan.isOpen();
    if (!picked) return;
    $('imageSize').value = Math.round(picked.box.w / canvas.width * 100); // % of the main image's width
    $('sizeNote').textContent = `${picked.box.w} × ${picked.box.h} px`;
  }
  const copy = items => items.map(p => ({ ...p, box: { ...p.box } }));

  // Keep at least the middle of the picture on the image, so it can't get lost.
  function moveTo(p, x, y) {
    p.box.x = Math.round(Math.max(-p.box.w / 2, Math.min(canvas.width - p.box.w / 2, x)));
    p.box.y = Math.round(Math.max(-p.box.h / 2, Math.min(canvas.height - p.box.h / 2, y)));
  }

  // A new width for the selected picture: same shape, same middle.
  function resize(width) {
    const { box, bitmap } = picked;
    const ratio = bitmap.height / bitmap.width;
    const w = Math.round(Math.max(16, 16 / ratio, Math.min(canvas.width * 1.5, width)));
    const x = box.x + box.w / 2, y = box.y + box.h / 2;
    box.w = w;
    box.h = Math.round(w * ratio);
    moveTo(picked, x - box.w / 2, y - box.h / 2);
    show();
  }
  $('imageSize').oninput = e => resize(canvas.width * e.target.value / 100);
  $('smaller').onclick = () => resize(picked.box.w / 1.1);
  $('bigger').onclick = () => resize(picked.box.w * 1.1);

  async function add(file) {
    if (!file) return;
    const target = original.width; // the image may change while the file loads
    let bitmap;
    try {
      bitmap = await createImageBitmap(file);
    } catch {
      return status('That image format is not supported.');
    }
    if (original.width !== target) return;
    const scale = Math.min(1, canvas.width * 0.4 / bitmap.width, canvas.height * 0.4 / bitmap.height);
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const step = list.length % 5 * Math.round(canvas.width * 0.03);
    picked = { bitmap, box: { x: Math.round((canvas.width - w) / 2) + step, y: Math.round((canvas.height - h) / 2) + step, w, h } };
    list.push(picked);
    selected = null;
    setMode(null);
    if (Scan.isOpen()) Scan.toggle(false);
    show();
    status('Drag the image to move it. Drag its corner to resize.');
  }

  function draw(g) {
    for (const { bitmap, box } of list) g.drawImage(bitmap, box.x, box.y, box.w, box.h);
  }

  /** The clickable outlines, one for each picture. */
  function boxes() {
    return list.map((p, i) => {
      const el = document.createElement('div');
      el.className = 'box picture' + (p === picked ? ' selected' : '');
      el.dataset.picture = i;
      place(el, p.box);
      if (p === picked) {
        const grip = document.createElement('span');
        grip.className = 'grip';
        grip.dataset.picture = i;
        el.append(grip);
      }
      return el;
    });
  }

  // Start of a move, or of a resize when the corner is dragged.
  function press(e) {
    const p = list[e.target.dataset.picture];
    if (Scan.isOpen()) Scan.toggle(false); // as selecting text does
    const resize = e.target.classList.contains('grip'); // read before redrawing
    const start = point(e), from = { ...p.box };
    picked = p;
    selected = null;
    show();
    const move = ev => {
      const to = point(ev), dx = to.x - start.x, dy = to.y - start.y;
      if (resize) { // the shape stays the same
        const scale = Math.max(16 / Math.min(from.w, from.h), (from.w + dx) / from.w, (from.h + dy) / from.h);
        p.box.w = Math.round(from.w * scale);
        p.box.h = Math.round(from.h * scale);
      } else {
        moveTo(p, from.x + dx, from.y + dy);
      }
      show();
    };
    const up = () => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  }

  function remove() {
    list = list.filter(p => p !== picked);
    picked = null;
    show();
  }

  $('addImage').onclick = () => $('imageFile').click();
  $('imageFile').onchange = e => { add(e.target.files[0]); e.target.value = ''; };
  $('removeImage').onclick = remove;

  addEventListener('keydown', e => {
    if (!picked || typing()) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); return remove(); }
    const step = e.shiftKey ? 10 : 1;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    moveTo(picked, picked.box.x + d[0], picked.box.y + d[1]);
    show();
  });

  return {
    add, draw, boxes, press,
    // Called on every redraw: selected text takes the place of a selected picture.
    sync() { if (selected) picked = null; remaining(); },
    deselect() { picked = null; remaining(); },
    snapshot: () => copy(list),
    // Also used after the pictures were merged into the image (with no argument).
    restore(items = []) { list = copy(items); picked = null; remaining(); },
  };
})();
