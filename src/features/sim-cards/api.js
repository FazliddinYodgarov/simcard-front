// ============================================================
// SIM Cards (Xodim SIM kartalari) — API layer
// Base URL: .env -> VITE_API_BASE_URL (http://192.168.52.124:8580)
// Endpoint: /api/v.1/sim-cards
// ============================================================
import api from '../../services/api';

const BASE = '/api/v.1/sim-cards';

/**
 * Create/Update — skalyar maydonlar QUERY params sifatida, file esa
 * multipart/form-data body sifatida yuboriladi (`/with-file` endpointi).
 */
const toParams = (form) => {
  const p = {
    employeeId: form.employeeId,
    operatorId: form.operatorId,
    typeId: form.typeId,
    isActive: form.isActive,
  };
  // Bo'sh bo'lmagan ixtiyoriy maydonlarni qo'shamiz.
  if (form.phoneNumber?.trim())     p.phoneNumber = form.phoneNumber.trim();
  if (form.tariff?.trim())          p.tariff = form.tariff.trim();
  if (form.roamingInternet?.trim()) p.roamingInternet = form.roamingInternet.trim();
  if (form.subscriptionFee !== '' && form.subscriptionFee != null)
    p.subscriptionFee = form.subscriptionFee;
  if (form.startDate)               p.startDate = form.startDate; // YYYY-MM-DD
  if (form.expirationDate)          p.expirationDate = form.expirationDate; // YYYY-MM-DD
  if (form.description?.trim())      p.description = form.description.trim();
  return p;
};

const buildFormData = (file) => {
  const fd = new FormData();
  if (file) fd.append('file', file);
  return fd;
};

export const simCardsApi = {
  // GET list (server-side pagination + filter + search)
  // params: { search, operatorId, typeId, page, size, sortBy, sortDirection }
  getAll:  (params) => api.get(BASE, { params }).then((r) => r.data),

  // GET by id -> { data: {...}, success }
  getById: (id)     => api.get(`${BASE}/${id}`).then((r) => r.data),

  // GET /employee/{employeeId} -> xodimga biriktirilgan barcha SIM kartalar
  getByEmployee: (employeeId) => api.get(`${BASE}/employee/${employeeId}`).then((r) => r.data),

  // GET /dashboard -> umumiy statistika (KPI, operator/tur bo'yicha)
  getDashboard: () => api.get(`${BASE}/dashboard`).then((r) => r.data),

  // POST /with-file (file ixtiyoriy)
  create:  (form, file) =>
    api.post(`${BASE}/with-file`, buildFormData(file), {
      params: toParams(form),
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data),

  // PUT /{id}/with-file (file ixtiyoriy)
  update:  (id, form, file) =>
    api.put(`${BASE}/${id}/with-file`, buildFormData(file), {
      params: toParams(form),
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data),

  // DELETE /{id}
  remove:  (id)     => api.delete(`${BASE}/${id}`).then((r) => r.data),

  // GET /{id}/download-file -> blob (file biriktirilmagan bo'lsa JSON xatolik qaytadi)
  downloadFile: (id) =>
    api.get(`${BASE}/${id}/download-file`, { responseType: 'blob' }),
};

/* ── Employee / org / dept fetchers (xodim tanlash uchun) ── */
export const employeeApi = {
  getOrgs:  ()        => api.post('/api/v.1/department/list-parent').then((r) => r.data),
  getDepts: (yurId)   => api.post(`/api/v.1/department/with-child?yurDepId=${yurId}&lang=lt`).then((r) => r.data),
  getEmps:  ({ yurDepId, depId, search, page }) =>
    api.post(
      `/api/v.1/employee-work/list-all?yurDepId=${yurDepId}${depId ? `&depId=${depId}` : ''}&search=${search || ''}`,
      { page, limit: 10 }
    ).then((r) => r.data),
};

export default simCardsApi;
