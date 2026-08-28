/**
 * Guaska e aplikacionit: shiriti anësor (sidebar) + shiriti i sipërm (topbar).
 * Thirre në çdo faqe të mbrojtur: mountShell({ profile, active, title }).
 * Menyja filtrohet sipas rolit të përdoruesit.
 */
import { signOut, isManager, isAdmin } from '../lib/auth.js';
import { t } from '../i18n/index.js';
import { toggleTheme, getTheme } from './theme.js';
import { el, escapeHtml } from '../utils/dom.js';
import { initials } from '../utils/format.js';

/** Përcaktimi i menysë: çelësi i faqes, ikona (lucide), href, dhe kush e sheh. */
const NAV = [
  { key: 'dashboard',  icon: 'layout-dashboard', href: 'dashboard.html',  show: (r) => isManager(r) },
  { key: 'employees',  icon: 'users',            href: 'employees.html',  show: (r) => isManager(r) },
  { key: 'attendance', icon: 'clock',            href: 'attendance.html', show: (r) => isManager(r) },
  { key: 'settings',   icon: 'settings',         href: 'settings.html',   show: (r) => isAdmin(r) },
];

function navLink(item, active, role) {
  const isActive = item.key === active;
  const base = 'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors';
  const cls = isActive
    ? `${base} bg-blue-600 text-white shadow-sm`
    : `${base} text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800`;
  return `
    <a href="${item.href}" class="${cls}">
      <i data-lucide="${item.icon}" class="h-[18px] w-[18px] shrink-0"></i>
      <span>${escapeHtml(t('nav.' + item.key))}</span>
    </a>`;
}

export function mountShell({ profile, active, title, companyName = 'BuildTrack ERP' }) {
  const role = profile.role;
  const links = NAV.filter((i) => i.show(role)).map((i) => navLink(i, active, role)).join('');

  const shell = el('div', { class: 'min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100' });
  shell.innerHTML = `
    <!-- Sidebar -->
    <aside id="sidebar" class="fixed inset-y-0 left-0 z-40 w-64 -translate-x-full border-r border-slate-200 bg-white transition-transform dark:border-slate-800 dark:bg-slate-900 lg:translate-x-0">
      <div class="flex h-16 items-center gap-2 border-b border-slate-200 px-5 dark:border-slate-800">
        <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
          <i data-lucide="building-2" class="h-5 w-5"></i>
        </div>
        <span class="truncate text-base font-semibold">${escapeHtml(companyName)}</span>
      </div>
      <nav class="flex flex-col gap-1 p-3">${links}</nav>
    </aside>

    <!-- Backdrop (mobile) -->
    <div id="backdrop" class="fixed inset-0 z-30 hidden bg-black/40 lg:hidden"></div>

    <!-- Main -->
    <div class="lg:pl-64">
      <header class="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
        <div class="flex items-center gap-3">
          <button id="menuBtn" class="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden" aria-label="Menu">
            <i data-lucide="menu" class="h-5 w-5"></i>
          </button>
          <h1 class="text-lg font-semibold">${escapeHtml(title || t('nav.' + active))}</h1>
        </div>
        <div class="flex items-center gap-2">
          <button id="themeBtn" class="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Tema">
            <i data-lucide="${getTheme() === 'dark' ? 'sun' : 'moon'}" class="h-5 w-5"></i>
          </button>
          <div class="flex items-center gap-2 rounded-lg px-2 py-1">
            <div class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">${initials(profile.full_name)}</div>
            <div class="hidden text-right sm:block">
              <div class="text-sm font-medium leading-tight">${escapeHtml(profile.full_name)}</div>
              <div class="text-xs text-slate-500">${escapeHtml(t('roles.' + role))}</div>
            </div>
          </div>
          <button id="logoutBtn" class="rounded-lg p-2 text-slate-600 hover:bg-red-50 hover:text-red-600 dark:text-slate-300 dark:hover:bg-red-500/10" aria-label="Dil">
            <i data-lucide="log-out" class="h-5 w-5"></i>
          </button>
        </div>
      </header>
      <main id="app-main" class="p-4 sm:p-6 lg:p-8"></main>
    </div>`;

  document.body.prepend(shell);

  // Ndërveprimet
  const sidebar = shell.querySelector('#sidebar');
  const backdrop = shell.querySelector('#backdrop');
  const openMenu = () => { sidebar.classList.remove('-translate-x-full'); backdrop.classList.remove('hidden'); };
  const closeMenu = () => { sidebar.classList.add('-translate-x-full'); backdrop.classList.add('hidden'); };
  shell.querySelector('#menuBtn').addEventListener('click', openMenu);
  backdrop.addEventListener('click', closeMenu);

  shell.querySelector('#themeBtn').addEventListener('click', () => {
    toggleTheme();
    if (window.lucide) {
      shell.querySelector('#themeBtn i').setAttribute('data-lucide', getTheme() === 'dark' ? 'sun' : 'moon');
      window.lucide.createIcons();
    }
  });

  shell.querySelector('#logoutBtn').addEventListener('click', async () => {
    await signOut();
    window.location.replace('../index.html');
  });

  if (window.lucide) window.lucide.createIcons();
  return shell.querySelector('#app-main');
}

export default mountShell;
