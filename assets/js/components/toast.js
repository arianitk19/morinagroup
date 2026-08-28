/** Njoftime "toast" të thjeshta (sukses / gabim / info). */
import { el } from '../utils/dom.js';

let container;

function ensureContainer() {
  if (!container) {
    container = el('div', { class: 'fixed top-4 right-4 z-[100] flex flex-col gap-2' });
    document.body.appendChild(container);
  }
  return container;
}

const STYLES = {
  success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  error: 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300',
  info: 'border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300',
  warning: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
};

export function toast(message, type = 'info', timeout = 3500) {
  const node = el('div', {
    class: `pointer-events-auto rounded-xl border px-4 py-3 text-sm shadow-lg backdrop-blur transition-all ${STYLES[type] || STYLES.info}`,
    role: 'status',
    text: message,
  });
  ensureContainer().appendChild(node);
  setTimeout(() => {
    node.style.opacity = '0';
    node.style.transform = 'translateX(8px)';
    setTimeout(() => node.remove(), 250);
  }, timeout);
}

export const notifySuccess = (m) => toast(m, 'success');
export const notifyError = (m) => toast(m, 'error');
