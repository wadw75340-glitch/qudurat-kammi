/**
 * Abstracted localStorage persistence adapter.
 * Designed so Supabase / Firebase adapters can replace these methods without touching UI components.
 */
const PREFIX = 'qudurat_kammi_v1_';

export const storageRepository = {
  get(key, fallback = null) {
    try {
      const raw = window.localStorage.getItem(PREFIX + key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    try {
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },

  remove(key) {
    try {
      window.localStorage.removeItem(PREFIX + key);
    } catch {
      // ignore storage errors in private mode
    }
  },
};

export function createEmptyProgress() {
  return {
    totalAttempted: 0,
    totalCorrect: 0,
    streak: 0,
    bestStreak: 0,
    points: 0,
    sectionStats: {},
    bookmarks: [],
    wrongIds: [],
    examHistory: [],
    lastActiveAt: new Date().toISOString(),
  };
}
