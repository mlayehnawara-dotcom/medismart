import { http } from './api.js';

const toFrontendRole = (role) => {
  if (!role) return 'INFIRMIER';
  if (role === 'ADMIN') return 'ADMIN_HOSPITAL';
  return role;
};

const toBackendRole = (role) => {
  if (!role) return 'INFIRMIER';
  if (role === 'ADMIN_HOSPITAL') return 'ADMIN';
  return role;
};

const buildMatricule = (user) => {
  const role = toFrontendRole(user?.role);
  const prefix = role === 'MEDECIN' ? 'MED' : role === 'INFIRMIER' ? 'INF' : role === 'SUPER_ADMIN' ? 'SUP' : 'ADM';
  const idPart = String(user?.id ?? '').padStart(4, '0');
  return `${prefix}-${idPart}`;
};

const mapUser = (user) => ({
  id: String(user?.id ?? ''),
  firstName: user?.prenom || '',
  lastName: user?.nom || '',
  email: user?.email || '',
  role: toFrontendRole(user?.role),
  status: user?.actif ? 'ACTIVE' : 'INACTIVE',
  matricule: buildMatricule(user),
  specialty: '',
  lastLogin: null,
});

const toPayload = (user, { includePassword = false } = {}) => {
  const payload = {
    nom: user?.lastName || user?.nom || '',
    prenom: user?.firstName || user?.prenom || '',
    email: user?.email || '',
    role: toBackendRole(user?.role),
  };

  if (includePassword) {
    payload.password = user?.password || '';
  } else if (user?.password) {
    payload.password = user.password;
  }

  return payload;
};

export const userService = {
  async getAll() {
    const data = await http.get('/admin/users');
    return (data || []).map(mapUser);
  },

  async create(userInput) {
    const payload = toPayload(userInput, { includePassword: true });
    if (!payload.password) {
      throw new Error('Mot de passe requis pour creer un utilisateur');
    }

    const created = await http.post('/admin/users', payload);
    return mapUser(created);
  },

  async update(userId, userInput) {
    const payload = toPayload(userInput, { includePassword: false });
    const updated = await http.put(`/admin/users/${userId}`, payload);
    return mapUser(updated);
  },

  async toggleStatus(userId) {
    await http.put(`/admin/users/${userId}/toggle-actif`, {});
    return true;
  },
};

export default userService;
