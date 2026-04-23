import { create } from 'zustand';
import { authService } from '../services/authService.js';

const persistedUser = authService.getCurrentUser();
const persistedIsAuthenticated = authService.isAuthenticated() && !!persistedUser;
const THEME_STORAGE_KEY = 'medismart_theme';

const getInitialDarkMode = () => {
  if (typeof window === 'undefined') return true;

  const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (storedTheme === 'dark') return true;
  if (storedTheme === 'light') return false;

  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
};

const applyThemeClass = (isDark) => {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', isDark);
};

const persistTheme = (isDark) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
};

const initialDark = getInitialDarkMode();
applyThemeClass(initialDark);

const useAppStore = create((set) => ({
  currentUser: persistedUser,
  isAuthenticated: persistedIsAuthenticated,
  isDark: initialDark,
  sidebarOpen: true,
  selectedRole: null,
  notifications: [],

  setCurrentUser: (user) => set({ currentUser: user }),
  setAuthenticated: (val) => set({ isAuthenticated: val }),

  hydrateAuth: () => {
    const user = authService.getCurrentUser();
    const isAuthenticated = authService.isAuthenticated() && !!user;
    set({ currentUser: user, isAuthenticated });
  },

  setDark: (isDark) =>
    set(() => {
      applyThemeClass(isDark);
      persistTheme(isDark);
      return { isDark };
    }),

  toggleDark: () =>
    set((s) => {
      const newDark = !s.isDark;
      applyThemeClass(newDark);
      persistTheme(newDark);
      return { isDark: newDark };
    }),

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSelectedRole: (role) => set({ selectedRole: role }),

  login: async ({ email, password, role }) => {
    const { user } = await authService.login(email, password, role);
    set({
      isAuthenticated: true,
      currentUser: user,
      selectedRole: role,
    });
    return user;
  },

  logout: async () => {
    await authService.logout();
    set({ isAuthenticated: false, currentUser: null, selectedRole: null });
  },
}));

export default useAppStore;
