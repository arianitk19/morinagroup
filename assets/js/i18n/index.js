/**
 * Motori i lehtë i përkthimeve (i18n).
 * Përdorimi:  import { t, setLocale } from './i18n/index.js';  t('nav.dashboard')
 */
import sq from './sq.js';

const LOCALES = { sq };

let current = (window.__BUILDTRACK_CONFIG__ && window.__BUILDTRACK_CONFIG__.DEFAULT_LOCALE) || 'sq';

/** Merr vlerën e ndërthurur nga një çelës me pika, p.sh. "nav.dashboard". */
function resolve(obj, path) {
  return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
}

/** Përkthe një çelës; nëse mungon, kthen vetë çelësin (i dukshëm gjatë zhvillimit). */
export function t(key, vars) {
  const dict = LOCALES[current] || LOCALES.sq;
  let value = resolve(dict, key);
  if (value === undefined) value = resolve(LOCALES.sq, key);
  if (value === undefined) return key;
  if (vars && typeof value === 'string') {
    for (const [k, v] of Object.entries(vars)) value = value.replaceAll(`{${k}}`, String(v));
  }
  return value;
}

export function setLocale(code) {
  if (LOCALES[code]) current = code;
}

export function getLocale() {
  return current;
}

/**
 * Përkthen automatikisht çdo element me atributin data-i18n në DOM.
 * P.sh. <span data-i18n="nav.dashboard"></span>
 */
export function applyTranslations(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
  });
}

export default { t, setLocale, getLocale, applyTranslations };
