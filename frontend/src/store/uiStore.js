import { create } from 'zustand';

// UI-only state shared between distant components (sidebar + floating chat).
export const useUiStore = create((set) => ({
  sidebarOpen: false,
  chatOpen: false,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  closeSidebar: () => set({ sidebarOpen: false }),
  toggleChat: () => set((s) => ({ chatOpen: !s.chatOpen })),
}));
