/** Shërbimi i Kompanisë — cilësimet multi-tenant (asgjë e koduar fort). */
import { api } from '../lib/api.js';

export const companyService = {
  getCompany(companyId) { return api.data.getById('companies', companyId); },
  getSettings(companyId) { return api.data.getOne('company_settings', { company_id: companyId }); },
  updateSettings(companyId, payload) { return api.data.updateWhere('company_settings', { company_id: companyId }, payload); },
  updateCompany(companyId, payload) { return api.data.update('companies', companyId, payload); },
};

export default companyService;
