import { createSlice } from '@reduxjs/toolkit';

// ============================================================
// Barrier Vehicle — Auth Slice
// Server response format:
// {
//   id, username, firstName, lastName, parentName,
//   token, role: string[], permissions: string[],
//   photoUploadPath
// }
// ============================================================

const initialState = {
  user:            localStorage.getItem('bv_user')
                     ? JSON.parse(localStorage.getItem('bv_user'))
                     : null,
  isAuthenticated: !!localStorage.getItem('bv_accessToken'),
  accessToken:     localStorage.getItem('bv_accessToken') || null,
  roles:           localStorage.getItem('bv_roles')
                     ? JSON.parse(localStorage.getItem('bv_roles'))
                     : [],
  permissions:     localStorage.getItem('bv_permissions')
                     ? JSON.parse(localStorage.getItem('bv_permissions'))
                     : [],
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    /**
     * login — serverdan kelgan response to'g'ridan-to'g'ri payload sifatida uzatiladi
     * payload = {
     *   id, username, firstName, lastName, parentName,
     *   token, role, permissions, photoUploadPath
     * }
     */
    login: (state, action) => {
      const {
        id,
        username,
        firstName,
        lastName,
        parentName,
        token,
        role        = [],
        permissions = [],
        photoUploadPath,
      } = action.payload;

      const fullName = [firstName, lastName].filter(Boolean).join(' ') || username;

      const user = {
        id,
        username,
        firstName,
        lastName,
        parentName,
        fullName,
        photoUploadPath,
      };

      state.user            = user;
      state.accessToken     = token;
      state.roles           = role;
      state.permissions     = permissions;
      state.isAuthenticated = true;

      localStorage.setItem('bv_user',        JSON.stringify(user));
      localStorage.setItem('bv_accessToken', token);
      localStorage.setItem('bv_roles',       JSON.stringify(role));
      localStorage.setItem('bv_permissions', JSON.stringify(permissions));
    },

    logout: (state) => {
      state.user            = null;
      state.accessToken     = null;
      state.roles           = [];
      state.permissions     = [];
      state.isAuthenticated = false;

      localStorage.removeItem('bv_user');
      localStorage.removeItem('bv_accessToken');
      localStorage.removeItem('bv_roles');
      localStorage.removeItem('bv_permissions');
    },

    updateToken: (state, action) => {
      state.accessToken = action.payload;
      localStorage.setItem('bv_accessToken', action.payload);
    },
  },
});

export const { login, logout, updateToken } = authSlice.actions;
export default authSlice.reducer;
