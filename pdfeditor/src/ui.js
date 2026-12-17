export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key === 'class') el.className = value;
    else if (key === 'style') el.style.cssText = value;
    else if (key in el) el[key] = value;
    else el.setAttribute(key, value);
  }
  el.append(...children.filter((c) => c != null));
  return el;
}

export function toast(message, kind = '') {
  const el = h('div', { class: `toast ${kind}`, role: 'status' }, message);
  document.querySelector('#toasts').append(el);
  setTimeout(() => el.remove(), 5000);
}

let busyCount = 0;
export async function busy(promise) {
  const spinner = document.querySelector('#busy');
  if (!busyCount++) spinner.hidden = false;
  try {
    return await promise;
  } finally {
    if (!--busyCount) spinner.hidden = true;
  }
}

/** A modal dialog. Resolves with whatever `close(value)` receives, or null. */
export function modal(title, build) {
  return new Promise((resolve) => {
    const dialog = h('dialog');
    let result = null;
    const close = (value) => {
      result = value;
      dialog.close();
    };
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(result);
    });
    dialog.append(
      h('header', {}, h('h2', {}, title), h('button', { class: 'icon', title: 'Close', onclick: () => close(null) }, '✕')),
      build(close),
    );
    document.body.append(dialog);
    dialog.showModal();
  });
}

/** Follow a pointer drag; `move(dx, dy, event)` gets offsets in screen pixels. */
export function drag(event, move, end) {
  event.preventDefault();
  const { clientX: x0, clientY: y0 } = event;
  const onMove = (e) => move(e.clientX - x0, e.clientY - y0, e);
  const onUp = (e) => {
    removeEventListener('pointermove', onMove);
    removeEventListener('pointerup', onUp);
    end?.(e.clientX - x0, e.clientY - y0, e);
  };
  addEventListener('pointermove', onMove);
  addEventListener('pointerup', onUp);
}
