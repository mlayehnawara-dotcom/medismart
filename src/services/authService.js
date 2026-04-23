/**
 * MediSmart - Auth Service
 * Backend-first authentication (JWT).
 */
import { http } from './api.js';

const normalizeRole = (role) => {
  if (!role) return 'INFIRMIER';
  if (role === 'ADMIN') return 'ADMIN_HOSPITAL';
  return role;
};

const mapBackendUser = (payload = {}, fallback = {}) => ({
  id: payload.id ?? fallback.id ?? null,
  firstName: payload.firstName || payload.prenom || fallback.firstName || '',
  lastName: payload.lastName || payload.nom || fallback.lastName || '',
  email: payload.email || fallback.email || '',
  role: normalizeRole(payload.role || fallback.role),
  status: payload.status || fallback.status || 'ACTIVE',
});

export const authService = {
  async login(email, password, role) {
    const data = await http.post('/auth/login', { email, password, role });
    const user = mapBackendUser(data?.user, {
      email: data?.email || email,
      role: data?.role || role,
    });

    if (!data?.token) {
      throw new Error("Token d'authentification manquant dans la reponse backend");
    }

    localStorage.setItem('ms_token', data.token);
    localStorage.setItem('ms_user', JSON.stringify(user));

    return { token: data.token, user };
  },

  async logout() {
    await http.post('/auth/logout', {}).catch(() => null);
    localStorage.removeItem('ms_token');
    localStorage.removeItem('ms_user');
  },

  getCurrentUser() {
    try {
      const raw = localStorage.getItem('ms_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated() {
    return !!localStorage.getItem('ms_token');
  },
};

export default authService;
