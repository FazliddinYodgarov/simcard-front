// ============================================================
// Phone Number Types (Telefon raqami turlari) — API layer
// Base URL: .env -> VITE_API_BASE_URL (http://192.168.52.124:8580)
// Endpoint: /api/v.1/phone-number-types
// ============================================================
import api from '../../services/api';

const BASE = '/api/v.1/phone-number-types';

/**
 * Create/update body — faqat `name` maydoni yuboriladi.
 * (Swagger'dagi `additionalProp1` faqat placeholder — `name` deb ishlanadi.)
 */
const toPayload = ({ name }) => ({ name: (name ?? '').trim() });

export const typesApi = {
  // GET list -> { total, data: [...], success }
  getAll:  ()         => api.get(BASE).then((r) => r.data),
  // GET by id -> { data: {...}, success }
  getById: (id)       => api.get(`${BASE}/${id}`).then((r) => r.data),
  // POST -> { name }
  create:  (form)     => api.post(BASE, toPayload(form)).then((r) => r.data),
  // PUT /{id} -> { name }
  update:  (id, form) => api.put(`${BASE}/${id}`, toPayload(form)).then((r) => r.data),
  // DELETE /{id}
  remove:  (id)       => api.delete(`${BASE}/${id}`).then((r) => r.data),
};

export default typesApi;
