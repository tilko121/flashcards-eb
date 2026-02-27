import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      login(token, user, refreshToken) {
        localStorage.setItem('kartice_token', token);
        if (refreshToken) localStorage.setItem('kartice_refresh', refreshToken);
        set({ token, user });
      },

      logout() {
        const refreshToken = localStorage.getItem('kartice_refresh');
        // Fire-and-forget logout to revoke refresh token on server
        if (refreshToken) {
          fetch('/api/v1/auth/logout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
          }).catch(() => {});
        }
        localStorage.removeItem('kartice_token');
        localStorage.removeItem('kartice_refresh');
        set({ token: null, user: null });
      },

      isAuthenticated() {
        return !!get().token;
      },

      hasRole(role) {
        const levels = { user: 1, moderator: 2, admin: 3 };
        const userLevel = levels[get().user?.role ?? 'user'] ?? 0;
        return userLevel >= (levels[role] ?? 99);
      },
    }),
    {
      name: 'kartice-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);
