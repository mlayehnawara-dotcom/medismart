export const ROLES = Object.freeze({
  MEDECIN: 'MEDECIN',
  INFIRMIER: 'INFIRMIER',
  ADMIN_HOSPITAL: 'ADMIN_HOSPITAL',
  SUPER_ADMIN: 'SUPER_ADMIN',
});

export const ALL_ROLES = Object.values(ROLES);

export const ROUTE_ACCESS = Object.freeze({
  dashboard: ALL_ROLES,
  queue: [ROLES.MEDECIN, ROLES.INFIRMIER],
  activity: [ROLES.MEDECIN, ROLES.ADMIN_HOSPITAL, ROLES.SUPER_ADMIN],
  newPatient: [ROLES.MEDECIN, ROLES.INFIRMIER],
  patientDetails: [ROLES.MEDECIN, ROLES.INFIRMIER],
  vitals: [ROLES.MEDECIN, ROLES.INFIRMIER],
  prescriptions: [ROLES.MEDECIN, ROLES.INFIRMIER],
  therapeutic: [ROLES.MEDECIN, ROLES.INFIRMIER],
  therapeuticCalendar: [ROLES.MEDECIN, ROLES.INFIRMIER],
  alerts: ALL_ROLES,
  decision: [ROLES.MEDECIN],
  analytics: [ROLES.MEDECIN, ROLES.ADMIN_HOSPITAL, ROLES.SUPER_ADMIN],
  users: [ROLES.ADMIN_HOSPITAL, ROLES.SUPER_ADMIN],
  audit: [ROLES.ADMIN_HOSPITAL, ROLES.SUPER_ADMIN],
  settings: [ROLES.SUPER_ADMIN],
  monitoring: [ROLES.SUPER_ADMIN],
  profile: ALL_ROLES,
});

export function hasRoleAccess(role, allowedRoles = ALL_ROLES) {
  if (!role) return false;
  if (!allowedRoles || allowedRoles.length === 0) return true;
  return allowedRoles.includes(role);
}
