/**
 * Autentikimi + autorizimi (punon në demo dhe Supabase përmes adaptorit `api`).
 */
import { api } from './api.js';

export const ROLES = ['super_admin', 'admin', 'project_manager', 'accountant', 'employee'];

export async function signIn(email, password) {
  return api.auth.signIn(email, password);
}

export async function signOut() {
  await api.auth.signOut();
}

export async function getSession() {
  return api.auth.getSession();
}

export async function getProfile() {
  return api.auth.getProfile();
}

/** Faqja fillestare sipas rolit: shefi → paneli; punëtori → portali i orëve. */
export function homeFor(role) {
  return isManager(role) ? 'dashboard.html' : 'worker.html';
}

/**
 * Roja e rrugës — thirre në krye të çdo faqeje të mbrojtur.
 * Nëse roli nuk lejohet, ridrejton në faqen e vet (punëtori NUK sheh kurrë pamjen e adminit).
 * @param {{ roles?: string[], redirect?: string }} [opts]
 */
export async function requireAuth(opts = {}) {
  const { roles, redirect = 'index.html' } = opts;
  const session = await getSession();
  if (!session) { window.location.replace(redirect); return null; }
  const profile = await getProfile();
  if (!profile || !profile.is_active) { await signOut(); window.location.replace(redirect); return null; }
  if (roles && roles.length && !roles.includes(profile.role)) {
    window.location.replace(homeFor(profile.role));
    return null;
  }
  return profile;
}

export function isManager(role) {
  return ['super_admin', 'admin', 'project_manager', 'accountant'].includes(role);
}
export function isAdmin(role) {
  return ['super_admin', 'admin'].includes(role);
}

export default { signIn, signOut, getSession, getProfile, requireAuth, homeFor, isManager, isAdmin, ROLES };
