/** Formatues me lokalizim shqip (sq-AL / sq). */

const LOCALE = 'sq';

export function formatCurrency(amount, currency = 'EUR') {
  const n = Number(amount || 0);
  try {
    return new Intl.NumberFormat(LOCALE, { style: 'currency', currency }).format(n);
  } catch {
    return `${n.toFixed(2)} ${currency}`;
  }
}

export function formatNumber(n) {
  return new Intl.NumberFormat(LOCALE).format(Number(n || 0));
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return new Intl.DateTimeFormat(LOCALE, { year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

export function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  return new Intl.DateTimeFormat(LOCALE, {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).format(d);
}

export function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((s) => s[0] || '').join('').toUpperCase();
}
