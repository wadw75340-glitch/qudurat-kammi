import { storageRepository, createEmptyProgress } from './storageRepository';

const USERS_KEY = 'users';
const SESSION_KEY = 'session';
const PROGRESS_PREFIX = 'progress_';

function normalizeIdentifier(identifier) {
  return String(identifier || '').trim().toLowerCase();
}

function getAllUsers() {
  return storageRepository.get(USERS_KEY, []);
}

function saveAllUsers(users) {
  storageRepository.set(USERS_KEY, users);
}

/**
 * Simple deterministic hash for local demo persistence (replace with Supabase Auth/Firebase Auth in production).
 */
function hashPasswordLocal(password) {
  let h = 2166136261;
  const str = String(password || '');
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `loc_${(h >>> 0).toString(16)}`;
}

export const authService = {
  getCurrentUser() {
    return storageRepository.get(SESSION_KEY, null);
  },

  enterGuestMode() {
    const guest = {
      id: 'guest',
      name: 'زائر بطل',
      grade: 'زائر',
      track: 'عام',
      identifier: 'guest',
      isGuest: true,
      createdAt: new Date().toISOString(),
    };
    storageRepository.set(SESSION_KEY, guest);
    return guest;
  },

  register({ name, grade, track, identifier, password }) {
    const cleanName = String(name || '').trim();
    const cleanId = normalizeIdentifier(identifier);

    if (cleanName.length < 2) {
      return { ok: false, error: 'يرجى إدخال الاسم الكامل أو الأول (حرفان على الأقل).' };
    }
    if (!cleanId || cleanId.length < 5) {
      return { ok: false, error: 'يرجى إدخال رقم جوال أو بريد إلكتروني صحيح.' };
    }
    if (!password || String(password).length < 4) {
      return { ok: false, error: 'يجب أن تتكون كلمة المرور من ٤ أحرف أو أرقام على الأقل.' };
    }

    const users = getAllUsers();
    if (users.some((u) => u.identifier === cleanId)) {
      return { ok: false, error: 'هذا الجوال أو البريد مسجّل مسبقاً. اختر تسجيل الدخول.' };
    }

    const newUser = {
      id: `stu_${Date.now()}`,
      name: cleanName,
      grade: grade || 'ثالث ثانوي',
      track: track || 'علمي',
      identifier: cleanId,
      passwordHash: hashPasswordLocal(password),
      isGuest: false,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    saveAllUsers(users);

    // Preserve guest progress if upgrading from guest session
    const current = authService.getCurrentUser();
    if (current?.isGuest) {
      const guestProgress = authService.getProgress('guest');
      if (guestProgress.totalAttempted > 0 || guestProgress.bookmarks.length > 0) {
        authService.saveProgress(newUser.id, guestProgress);
      }
    }

    const publicUser = { ...newUser };
    delete publicUser.passwordHash;
    storageRepository.set(SESSION_KEY, publicUser);
    return { ok: true, user: publicUser };
  },

  login({ identifier, password }) {
    const cleanId = normalizeIdentifier(identifier);
    if (!cleanId || !password) {
      return { ok: false, error: 'يرجى تعبئة بيانات الدخول وكلمة المرور.' };
    }

    const users = getAllUsers();
    const found = users.find((u) => u.identifier === cleanId);
    if (!found || found.passwordHash !== hashPasswordLocal(password)) {
      return { ok: false, error: 'بيانات الدخول غير صحيحة. تأكد من الرقم أو البريد وكلمة المرور.' };
    }

    const publicUser = { ...found };
    delete publicUser.passwordHash;
    storageRepository.set(SESSION_KEY, publicUser);
    return { ok: true, user: publicUser };
  },

  logout() {
    storageRepository.remove(SESSION_KEY);
  },

  getProgress(userId) {
    if (!userId) return createEmptyProgress();
    return {
      ...createEmptyProgress(),
      ...storageRepository.get(PROGRESS_PREFIX + userId, {}),
    };
  },

  saveProgress(userId, progress) {
    if (!userId) return;
    storageRepository.set(PROGRESS_PREFIX + userId, {
      ...progress,
      lastActiveAt: new Date().toISOString(),
    });
  },
};
