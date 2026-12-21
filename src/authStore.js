import { create } from 'zustand';
import * as api from './duckAuth';
export const useAuthStore = create((set) => ({
  loggedIn: false, userData: null, checking: true,
  async checkAuth() {
    const token = localStorage.getItem('jwt');
    if (!token) { set({ checking: false }); return; }
    try {
      const user = await api.getContent(token);
      if (localStorage.getItem('jwt') === token) set({ loggedIn: true, userData: user });
    } catch { if (localStorage.getItem('jwt') === token) localStorage.removeItem('jwt'); }
    finally { set({ checking: false }); }
  },
  async login(username, password) {
    const data = await api.authorize(username, password);
    try {
      const user = data.user ?? await api.getContent(data.jwt);
      set({ loggedIn: true, userData: user });
    } catch (error) { localStorage.removeItem('jwt'); throw error; }
  },
  logout() { localStorage.removeItem('jwt'); set({ loggedIn: false, userData: null }); },
}));
