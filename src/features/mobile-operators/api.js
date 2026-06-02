// ============================================================
// Mobile Operators (SIM kartalar) — API layer
// Base URL: .env -> VITE_API_BASE_URL (http://192.168.52.124:8580)
// Endpoint: /api/v.1/mobile-operators
// ============================================================
import api from '../../services/api';

const BASE = '/api/v.1/mobile-operators';

/**
 * Create/update body — asl maydon nomlari bilan yuboriladi.
 * (Swagger'dagi `additionalProp1/2/3` faqat placeholder — ishlatilmaydi.)
 */
const toPayload = ({ name, contractNumber, description }) => ({
  name: (name ?? '').trim(),
  contractNumber: (contractNumber ?? '').trim(),
  description: (description ?? '').trim(),
});

export const operatorsApi = {
  // GET list -> { total, success, data: [...] }
  getAll:  ()         => api.get(BASE).then((r) => r.data),
  // GET by id -> { success, data: {...} }
  getById: (id)       => api.get(`${BASE}/${id}`).then((r) => r.data),
  // POST -> additionalProp map
  create:  (form)     => api.post(BASE, toPayload(form)).then((r) => r.data),
  // PUT /{id} -> additionalProp map
  update:  (id, form) => api.put(`${BASE}/${id}`, toPayload(form)).then((r) => r.data),
  // DELETE /{id}
  remove:  (id)       => api.delete(`${BASE}/${id}`).then((r) => r.data),
};

export default operatorsApi;
