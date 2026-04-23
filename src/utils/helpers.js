export const getPriorityConfig = (level) => {
  const configs = {
    'CRITIQUE': { class: 'badge-critical', bg: 'priority-critical', color: '#FF2D55', label: 'CRITIQUE', rank: 0 },
    'URGENT': { class: 'badge-urgent', bg: 'priority-urgent', color: '#FF9500', label: 'URGENT', rank: 1 },
    'SEMI-URGENT': { class: 'badge-semi', bg: 'priority-semi', color: '#00D4FF', label: 'SEMI-URGENT', rank: 2 },
    'NON-URGENT': { class: 'badge-non-urgent', bg: 'priority-non-urgent', color: '#30D158', label: 'NON-URGENT', rank: 3 },
  };
  return configs[level] || configs['NON-URGENT'];
};
export const getAlertConfig = (type) => ({
  CRITICAL: { color: '#FF2D55', bg: 'rgba(255,45,85,0.12)', border: 'rgba(255,45,85,0.4)', label: 'CRITIQUE' },
  WARNING: { color: '#FF9500', bg: 'rgba(255,149,0,0.12)', border: 'rgba(255,149,0,0.4)', label: 'WARNING' },
  INFO: { color: '#00D4FF', bg: 'rgba(0,212,255,0.1)', border: 'rgba(0,212,255,0.35)', label: 'INFO' },
}[type] || {});
export const getRoleConfig = (role) => ({
  MEDECIN: { label: 'Médecin', color: '#00D4FF', shortLabel: 'MD' },
  INFIRMIER: { label: 'Infirmier(e)', color: '#30D158', shortLabel: 'INF' },
  ADMIN_HOSPITAL: { label: 'Admin. Hospitalier', color: '#BF5AF2', shortLabel: 'ADM' },
  SUPER_ADMIN: { label: 'Super Admin', color: '#FF9500', shortLabel: 'SA' },
}[role] || { label: role, color: '#8888AA', shortLabel: '?' });
export const formatTime = (iso) => {
  if (!iso) return '--:--';
  return new Date(iso).toLocaleTimeString('fr-TN', { hour: '2-digit', minute: '2-digit' });
};
export const formatDate = (iso) => {
  if (!iso) return '--';
  return new Date(iso).toLocaleDateString('fr-TN', { day: '2-digit', month: 'short', year: 'numeric' });
};
export const formatDateTime = (iso) => !iso ? '--' : `${formatDate(iso)} ${formatTime(iso)}`;
export const getInitials = (f, l) => `${f?.[0]||''}${l?.[0]||''}`.toUpperCase();
export const getAdherenceColor = (r) => r >= 90 ? '#30D158' : r >= 75 ? '#FF9500' : '#FF2D55';
export const getScoreColor = (s) => s >= 80 ? '#FF2D55' : s >= 60 ? '#FF9500' : s >= 40 ? '#00D4FF' : '#30D158';
