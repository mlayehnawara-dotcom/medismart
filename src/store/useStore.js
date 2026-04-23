import { create } from 'zustand';

export const useStore = create((set, get) => ({
  theme: 'dark',
  toggleTheme: () => {
    const newTheme = get().theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    set({ theme: newTheme });
  },

  currentUser: null,
  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  patients: [],
  alertes: [],
  kpis: {},

  acquitterAlerte: (id) =>
    set((s) => ({
      alertes: s.alertes.map((a) =>
        a.id === id
          ? {
              ...a,
              acquittee: true,
              acquittePar: s.currentUser?.nom || 'Utilisateur',
              acquitteAt: new Date().toISOString(),
            }
          : a
      ),
    })),

  surclasserPriorite: (patientId, nouvellePriorite) =>
    set((s) => ({
      patients: s.patients.map((p) =>
        p.id === patientId
          ? { ...p, priorite: nouvellePriorite, surclasse: true }
          : p
      ),
    })),

  selectedPatient: null,
  setSelectedPatient: (p) => set({ selectedPatient: p }),

  notifications: [],
  markNotificationsRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    })),
}));
