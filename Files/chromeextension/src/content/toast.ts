const TOAST_ID = 'flow-extension-toast';

export function showToast(message: string): void {
  document.getElementById(TOAST_ID)?.remove();

  const toast = document.createElement('div');
  toast.id = TOAST_ID;
  toast.textContent = message;
  Object.assign(toast.style, {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    zIndex: '2147483647',
    background: '#18181b',
    color: '#fff',
    padding: '10px 16px',
    borderRadius: '10px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontSize: '13px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
    opacity: '0',
    transition: 'opacity 0.15s ease, transform 0.15s ease',
    transform: 'translateY(6px)',
  } satisfies Partial<CSSStyleDeclaration>);

  document.body.appendChild(toast);
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(6px)';
    setTimeout(() => toast.remove(), 200);
  }, 2200);
}
