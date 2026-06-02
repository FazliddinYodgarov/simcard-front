// ============================================================
// Barrier Vehicle — Auth Service (Real API)
// Endpoint: POST /api/v.1/auth-payload
// Body:     { username: string, password: string }
// Response: { id, username, firstName, lastName, token,
//             role: string[], permissions: string[], ... }
// ============================================================
import api from './api';

export const authService = {
  /**
   * Tizimga kirish
   * @param {string} username
   * @param {string} password
   * @returns API response object
   */
  login: async (username, password) => {
    const response = await api.post('/api/v.1/auth-payload', {
      username,
      password,
    });
    // Server to'g'ridan-to'g'ri user obyektini qaytaradi
    return response.data;
  },

  /**
   * Tizimdan chiqish — local tozalash
   */
  logout: () => {
    localStorage.removeItem('bv_accessToken');
    localStorage.removeItem('bv_user');
    localStorage.removeItem('bv_roles');
    localStorage.removeItem('bv_permissions');
  },
};
