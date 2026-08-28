/** Menaxhimi i temës (e errët / e çelët). Ruhet në kujtesë të sesionit, jo në localStorage. */

let current = 'light';

export function initTheme() {
  // Respekton preferencën e sistemit në ngarkim.
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    current = 'dark';
  }
  applyTheme(current);
}

export function applyTheme(mode) {
  current = mode;
  document.documentElement.classList.toggle('dark', mode === 'dark');
}

export function toggleTheme() {
  applyTheme(current === 'dark' ? 'light' : 'dark');
  return current;
}

export function getTheme() {
  return current;
}
