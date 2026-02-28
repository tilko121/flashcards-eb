import { create } from 'zustand';

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
}

const stored = localStorage.getItem('theme');
const initial = stored === 'light' ? 'light' : 'dark';

export const useThemeStore = create((set) => ({
  theme: initial,
  toggleTheme: () =>
    set((s) => {
      const next = s.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      return { theme: next };
    }),
}));
