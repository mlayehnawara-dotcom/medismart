/**
 * MediSmart - UserManagement Page
 * Backend-driven user management.
 */
import { useEffect, useMemo, useState } from 'react';
import { Users, PlusCircle, Edit2, Shield, RefreshCw } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import useAppStore from '../../store/appStore.js';
import { userService } from '../../services/userService.js';
import { getRoleConfig, formatDateTime, getInitials } from '../../utils/helpers.js';

const ROLE_OPTIONS = {
  MEDECIN: { label: 'Medecin Urgentiste' },
  INFIRMIER: { label: 'Infirmier(e)' },
  ADMIN_HOSPITAL: { label: 'Administrateur Hospitalier' },
  SUPER_ADMIN: { label: 'Super Administrateur' },
};

const PERMISSIONS_BY_ROLE = {
  MEDECIN: ['Voir patients', 'Prescriptions', 'Alertes', 'Surclassement', 'Rapports'],
  INFIRMIER: ['Enregistrer patient', 'Constantes vitales', 'Prises medicaments', 'Alertes (lecture)'],
  ADMIN_HOSPITAL: ['Tout voir', 'Gerer utilisateurs', 'Rapports', 'Exporter donnees'],
  SUPER_ADMIN: ['Acces total', 'Config systeme', 'Seuils cliniques', 'Sauvegardes', 'Logs'],
};

export default function UserManagement() {
  const { isDark } = useAppStore();
  const [userList, setUserList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('ALL');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [newUser, setNewUser] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: 'MEDECIN',
    password: '',
    specialty: '',
  });

  const cardBg = isDark ? 'var(--surface)' : 'var(--surface-elevated)';

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const rows = await userService.getAll();
      setUserList(rows);
      if (!selected && rows.length > 0) setSelected(rows[0]);
      if (selected) {
        const updatedSelected = rows.find((u) => String(u.id) === String(selected.id));
        setSelected(updatedSelected || null);
      }
    } catch (e) {
      setError(e?.message || 'Erreur chargement utilisateurs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filtered = useMemo(
    () => userList.filter((u) => filter === 'ALL' || u.role === filter),
    [userList, filter]
  );

  const createUser = async () => {
    if (!newUser.firstName || !newUser.lastName || !newUser.email || !newUser.password) return;

    setSaving(true);
    setError('');
    try {
      const created = await userService.create(newUser);
      const next = [...userList, created];
      setUserList(next);
      setSelected(created);
      setShowCreate(false);
      setNewUser({ firstName: '', lastName: '', email: '', role: 'MEDECIN', password: '', specialty: '' });
    } catch (e) {
      setError(e?.message || 'Creation utilisateur impossible');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (id) => {
    try {
      await userService.toggleStatus(id);
      setUserList((prev) =>
        prev.map((u) =>
          String(u.id) === String(id)
            ? { ...u, status: u.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' }
            : u
        )
      );
      setSelected((prev) =>
        prev && String(prev.id) === String(id)
          ? { ...prev, status: prev.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' }
          : prev
      );
    } catch (e) {
      setError(e?.message || 'Impossible de changer le statut');
    }
  };

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <PageHeader title="Gestion des Utilisateurs" subtitle="Comptes, roles et permissions du personnel" />
        <div className="flex gap-2">
          <Button variant="secondary" icon={RefreshCw} onClick={loadUsers} loading={loading}>
            Actualiser
          </Button>
          <Button icon={PlusCircle} onClick={() => setShowCreate(true)}>
            Nouvel utilisateur
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl p-3 text-sm" style={{ background: 'rgba(255,45,85,0.12)', border: '1px solid rgba(255,45,85,0.3)', color: '#FF2D55' }}>
          {error}
        </div>
      )}

      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total', count: userList.length, color: '#00D4FF', filter: 'ALL' },
          { label: 'Medecins', count: userList.filter((u) => u.role === 'MEDECIN').length, color: '#00D4FF', filter: 'MEDECIN' },
          { label: 'Infirmiers', count: userList.filter((u) => u.role === 'INFIRMIER').length, color: '#30D158', filter: 'INFIRMIER' },
          { label: 'Admins', count: userList.filter((u) => ['ADMIN_HOSPITAL', 'SUPER_ADMIN'].includes(u.role)).length, color: '#BF5AF2', filter: 'ADMIN_HOSPITAL' },
        ].map((s, i) => (
          <button
            key={i}
            onClick={() => setFilter(s.filter === filter ? 'ALL' : s.filter)}
            className="rounded-2xl p-4 text-center transition-all"
            style={{
              background: filter === s.filter ? `${s.color}15` : cardBg,
              border: `1px solid ${filter === s.filter ? `${s.color}40` : 'var(--border-soft)'}`,
              backdropFilter: 'blur(16px)',
            }}
          >
            <div className="text-2xl font-bold" style={{ fontFamily: 'Syne', color: s.color }}>{s.count}</div>
            <div className="text-xs text-gray-500 mt-1">{s.label}</div>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl overflow-hidden" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                {['Utilisateur', 'Role', 'Email', 'Matricule', 'Statut', 'Actions'].map((h) => (
                  <th key={h} className="text-left text-xs text-gray-500 font-semibold py-3 px-4 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!loading && filtered.map((u) => {
                const rc = getRoleConfig(u.role);
                return (
                  <tr key={u.id} className="table-row-hover border-b border-white/5 cursor-pointer" onClick={() => setSelected(u)}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: `${rc.color}15`, color: rc.color }}>
                          {getInitials(u.firstName, u.lastName)}
                        </div>
                        <div>
                          <div className="font-semibold">{u.firstName} {u.lastName}</div>
                          {u.specialty && <div className="text-xs text-gray-500">{u.specialty}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: `${rc.color}15`, color: rc.color }}>
                        {rc.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-400">{u.email}</td>
                    <td className="py-3 px-4 text-xs" style={{ fontFamily: 'JetBrains Mono', color: '#8888AA' }}>{u.matricule}</td>
                    <td className="py-3 px-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${u.status === 'ACTIVE' ? 'bg-[#30D15820] text-[#30D158]' : 'bg-red-500/15 text-red-400'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => setSelected(u)} className="p-1.5 rounded-lg hover:bg-white/8 text-gray-500 hover:text-[#00D4FF] transition-colors">
                          <Edit2 size={13} />
                        </button>
                        <button onClick={() => toggleStatus(u.id)} className="p-1.5 rounded-lg hover:bg-white/8 text-gray-500 hover:text-red-400 transition-colors">
                          <Shield size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {loading && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-gray-500">
                    Chargement des utilisateurs depuis la base de donnees...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {selected ? (
          <div className="space-y-4">
            <div className="rounded-2xl p-5 text-center" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
              <div className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-3" style={{ background: `${getRoleConfig(selected.role).color}20`, color: getRoleConfig(selected.role).color }}>
                {getInitials(selected.firstName, selected.lastName)}
              </div>
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18 }}>{selected.firstName} {selected.lastName}</h3>
              <div className="mt-1">
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ background: `${getRoleConfig(selected.role).color}15`, color: getRoleConfig(selected.role).color }}>
                  {getRoleConfig(selected.role).label}
                </span>
              </div>
              <div className="mt-3 space-y-1 text-xs text-gray-400">
                <p>{selected.email}</p>
                <p style={{ fontFamily: 'JetBrains Mono' }}>{selected.matricule}</p>
                {selected.lastLogin && <p>Derniere connexion : {formatDateTime(selected.lastLogin)}</p>}
              </div>
            </div>
            <div className="rounded-2xl p-4" style={{ background: cardBg, border: '1px solid rgba(0,212,255,0.1)', backdropFilter: 'blur(16px)' }}>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Permissions</h4>
              <ul className="space-y-1.5">
                {(PERMISSIONS_BY_ROLE[selected.role] || []).map((p, i) => (
                  <li key={i} className="flex items-center gap-2 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: getRoleConfig(selected.role).color }} />
                    <span className="text-gray-300">{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-48 text-gray-500 rounded-2xl" style={{ background: cardBg, border: '1px solid var(--border-soft)' }}>
            <div className="text-center"><Users size={28} className="mx-auto mb-2 opacity-30" /><p className="text-sm">Selectionnez un utilisateur</p></div>
          </div>
        )}
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Creer un compte utilisateur">
        <div className="space-y-4 p-5">
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              ['Prenom', 'firstName', 'Mehdi'],
              ['Nom', 'lastName', 'Karoui'],
            ].map(([label, key, ph]) => (
              <div key={key}>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">{label}</label>
                <input className="input-field" value={newUser[key]} onChange={(e) => setNewUser((p) => ({ ...p, [key]: e.target.value }))} placeholder={ph} />
              </div>
            ))}
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">Email professionnel</label>
            <input className="input-field" type="email" value={newUser.email} onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))} placeholder="prenom.nom@medismart.tn" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">Mot de passe</label>
            <input className="input-field" type="password" value={newUser.password} onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))} placeholder="Mot de passe initial" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">Role</label>
            <select className="input-field" value={newUser.role} onChange={(e) => setNewUser((p) => ({ ...p, role: e.target.value }))}>
              {Object.entries(ROLE_OPTIONS).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">Specialite</label>
            <input className="input-field" value={newUser.specialty} onChange={(e) => setNewUser((p) => ({ ...p, specialty: e.target.value }))} placeholder="Urgentiste, Soins intensifs..." />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowCreate(false)}>Annuler</Button>
            <Button onClick={createUser} loading={saving} disabled={!newUser.firstName || !newUser.lastName || !newUser.email || !newUser.password}>
              Creer le compte
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
