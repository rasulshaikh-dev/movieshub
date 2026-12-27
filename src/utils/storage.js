import { formatMediaItem } from './helpers.js';

export const STORAGE_KEYS = {
  AUTH_USER: 'movieshub_demo_user',
  REGISTERED_ACCOUNTS: 'movieshub_demo_accounts',
  SELECTED_PROFILE: 'movieshub_selected_profile',
  WATCHLIST: 'movieshub_watchlist',
};

function getSafeStorage(customStorage) {
  if (customStorage) {
    return customStorage;
  }
  if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
    return globalThis.localStorage;
  }
  return null;
}

function readJson(key, fallback, customStorage) {
  const storage = getSafeStorage(customStorage);
  if (!storage) {
    return fallback;
  }

  try {
    const rawValue = storage.getItem(key);
    if (!rawValue) {
      return fallback;
    }
    return JSON.parse(rawValue);
  } catch {
    return fallback;
  }
}

function writeJson(key, value, customStorage) {
  const storage = getSafeStorage(customStorage);
  if (!storage) {
    return false;
  }

  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function removeKey(key, customStorage) {
  const storage = getSafeStorage(customStorage);
  if (!storage) {
    return;
  }
  try {
    storage.removeItem(key);
  } catch {
    // Ignore storage removal errors in restricted environments
  }
}

/* Watchlist persistence */

export function getWatchlist(customStorage) {
  const list = readJson(STORAGE_KEYS.WATCHLIST, [], customStorage);
  return Array.isArray(list) ? list : [];
}

export function isInWatchlist(id, mediaType = 'movie', watchlist = []) {
  return watchlist.some(
    (entry) => String(entry.id) === String(id) && (entry.media_type || 'movie') === mediaType
  );
}

export function addToWatchlist(item, customStorage) {
  const formatted = formatMediaItem(item);
  if (!formatted || formatted.id === undefined || formatted.id === null) {
    return {
      added: false,
      list: getWatchlist(customStorage),
    };
  }

  const currentList = getWatchlist(customStorage);
  if (isInWatchlist(formatted.id, formatted.media_type, currentList)) {
    return {
      added: false,
      list: currentList,
    };
  }

  const updatedList = [formatted, ...currentList];
  writeJson(STORAGE_KEYS.WATCHLIST, updatedList, customStorage);
  return {
    added: true,
    list: updatedList,
  };
}

export function removeFromWatchlist(id, mediaType = 'movie', customStorage) {
  const currentList = getWatchlist(customStorage);
  const updatedList = currentList.filter(
    (entry) => !(String(entry.id) === String(id) && (entry.media_type || 'movie') === mediaType)
  );
  writeJson(STORAGE_KEYS.WATCHLIST, updatedList, customStorage);
  return updatedList;
}

/* Frontend-only demo authentication (never stores passwords) */

export function getAuthUser(customStorage) {
  const user = readJson(STORAGE_KEYS.AUTH_USER, null, customStorage);
  if (!user || typeof user !== 'object' || !user.email) {
    return null;
  }
  return user;
}

export function saveAuthUser({ name, email, rememberMe = false }, customStorage) {
  const cleanUser = {
    name: (name || email.split('@')[0] || 'Guest').trim(),
    email: email.trim().toLowerCase(),
    rememberMe: Boolean(rememberMe),
    signedInAt: new Date().toISOString(),
  };

  writeJson(STORAGE_KEYS.AUTH_USER, cleanUser, customStorage);
  return cleanUser;
}

export function clearAuthUser(customStorage) {
  removeKey(STORAGE_KEYS.AUTH_USER, customStorage);
}

export function getRegisteredAccounts(customStorage) {
  const accounts = readJson(STORAGE_KEYS.REGISTERED_ACCOUNTS, [], customStorage);
  return Array.isArray(accounts) ? accounts : [];
}

export function registerDemoAccount({ name, email }, customStorage) {
  const normalizedEmail = email.trim().toLowerCase();
  const cleanAccount = {
    name: name.trim(),
    email: normalizedEmail,
    createdAt: new Date().toISOString(),
  };

  const accounts = getRegisteredAccounts(customStorage);
  const existingIndex = accounts.findIndex((account) => account.email === normalizedEmail);
  const updatedAccounts = [...accounts];

  if (existingIndex >= 0) {
    updatedAccounts[existingIndex] = cleanAccount;
  } else {
    updatedAccounts.push(cleanAccount);
  }

  writeJson(STORAGE_KEYS.REGISTERED_ACCOUNTS, updatedAccounts, customStorage);
  return cleanAccount;
}

/* Selected profile persistence */

export function getSelectedProfile(customStorage) {
  const profile = readJson(STORAGE_KEYS.SELECTED_PROFILE, null, customStorage);
  if (!profile || typeof profile !== 'object' || !profile.id) {
    return null;
  }
  return profile;
}

export function saveSelectedProfile(profile, customStorage) {
  if (!profile || !profile.id) {
    return null;
  }
  writeJson(STORAGE_KEYS.SELECTED_PROFILE, profile, customStorage);
  return profile;
}

export function clearSelectedProfile(customStorage) {
  removeKey(STORAGE_KEYS.SELECTED_PROFILE, customStorage);
}
