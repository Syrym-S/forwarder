export const SEARCH_CACHE_PREFIX = "forwarder.search-cache.v1.";
export const SEARCH_CACHE_SESSION_KEY = `${SEARCH_CACHE_PREFIX}session`;
export const SEARCH_CACHE_EVENT = "forwarder:search-cache-cleared";
export const SEARCH_HISTORY_EVENT = "forwarder:search-history-changed";
export const SEARCH_CACHE_TTL = 7 * 24 * 60 * 60 * 1000;
const LEGACY_ADDRESS_HISTORY_KEY = "forwarder.route-address-history.v1";

function browserStorage() {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

function browserSession() {
  const data = globalThis.window?.APP_DATA;
  if (!data?.nonce) return null;
  // Only a fingerprint is persisted; the nonce itself stays in APP_DATA.
  let fingerprint = 2166136261;
  for (const character of data.nonce) {
    fingerprint = Math.imul(fingerprint ^ character.charCodeAt(0), 16777619);
  }
  return JSON.stringify([
    data.mode || "production",
    data.user_id ?? data.user_email ?? "",
    fingerprint >>> 0,
  ]);
}

export function createSearchCache({
  getStorage = browserStorage,
  getSession = browserSession,
  now = Date.now,
  onClear = () => {},
  onHistoryChange = () => {},
} = {}) {
  let session;
  let invalidated = false;

  function readSession(storage) {
    try {
      return JSON.parse(storage?.getItem(SEARCH_CACHE_SESSION_KEY) || "null");
    } catch {
      return null;
    }
  }

  function removeEntries(storage) {
    if (!storage) return;
    const keys = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key?.startsWith(SEARCH_CACHE_PREFIX) && key !== SEARCH_CACHE_SESSION_KEY)
        keys.push(key);
    }
    keys.forEach((key) => storage.removeItem(key));
    storage.removeItem(LEGACY_ADDRESS_HISTORY_KEY);
  }

  function isActive(storage) {
    const current = getSession();
    if (session === undefined) {
      session = current;
      const saved = readSession(storage);
      if (!current || saved?.id !== current) {
        removeEntries(storage);
        storage?.setItem(SEARCH_CACHE_SESSION_KEY, JSON.stringify({ id: current }));
      } else {
        invalidated = saved.invalidated === true;
      }
    }
    if (invalidated || !current || current !== session) return false;
    const saved = readSession(storage);
    return !storage || (saved?.id === session && !saved.invalidated);
  }

  function keyFor(id) {
    return `${SEARCH_CACHE_PREFIX}query.${encodeURIComponent(id)}`;
  }

  function read(id) {
    try {
      const storage = getStorage();
      if (!isActive(storage)) return null;
      const key = keyFor(id);
      let entry;
      try {
        entry = JSON.parse(storage?.getItem(key) || "null");
      } catch {
        storage?.removeItem(key);
        return null;
      }
      if (!entry || !Number.isFinite(entry.expiresAt) || entry.expiresAt <= now()) {
        storage?.removeItem(key);
        return null;
      }
      return entry;
    } catch {
      return null;
    }
  }

  function write(id, value) {
    try {
      const storage = getStorage();
      if (!isActive(storage)) return null;
      if (value === "" || value === null || value === undefined) {
        storage?.removeItem(keyFor(id));
        return null;
      }
      const entry = { value, expiresAt: now() + SEARCH_CACHE_TTL };
      storage?.setItem(keyFor(id), JSON.stringify(entry));
      return entry;
    } catch {
      // Search remains usable when storage is blocked or full.
      return null;
    }
  }

  function clear() {
    invalidated = true;
    try {
      const storage = getStorage();
      session ??= getSession();
      const saved = readSession(storage);
      // An old tab must not delete searches belonging to a newly signed-in user.
      if (!saved || saved.id === session) {
        // Persist invalidation first so other tabs cannot recreate the cache.
        const marker = JSON.stringify({ id: session, invalidated: true });
        try {
          storage?.setItem(SEARCH_CACHE_SESSION_KEY, marker);
        } finally {
          // Deletions must still run if a full storage rejects the larger marker.
          removeEntries(storage);
          storage?.setItem(SEARCH_CACHE_SESSION_KEY, marker);
        }
      }
    } catch {
      // Still notify mounted searches when persistent storage is unavailable.
    }
    onClear();
  }

  function history(id) {
    const historyId = `history.${id}`;
    const saved = read(historyId);
    const entries = Array.isArray(saved?.value) ? saved.value : [];
    const seen = new Set();
    const recent = entries.filter((entry) => {
      if (typeof entry?.query !== "string" || !entry.query.trim()
        || !Number.isFinite(entry.expiresAt) || entry.expiresAt <= now()) return false;
      const key = entry.query.toLocaleLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 10);
    // Preserve the last query saved by the previous cache format, with its original TTL.
    if (!saved) {
      const previous = read(id);
      if (typeof previous?.value === "string" && previous.value.trim().length >= 2) {
        recent.push({ query: previous.value.trim(), expiresAt: previous.expiresAt });
      }
    }
    if (JSON.stringify(recent) !== JSON.stringify(entries)) write(historyId, recent);
    return recent;
  }

  function remember(id, value) {
    const query = typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
    if (query.length < 2) return false;
    const entries = [
      { query, expiresAt: now() + SEARCH_CACHE_TTL },
      ...history(id).filter((entry) => entry.query.toLocaleLowerCase() !== query.toLocaleLowerCase()),
    ].slice(0, 10);
    if (!write(`history.${id}`, entries)) return false;
    onHistoryChange();
    return true;
  }

  function prune() {
    try {
      const storage = getStorage();
      if (!isActive(storage) || !storage) return;
      const ids = [];
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        const prefix = `${SEARCH_CACHE_PREFIX}query.`;
        if (key?.startsWith(prefix)) ids.push(decodeURIComponent(key.slice(prefix.length)));
      }
      ids.forEach((id) => id.startsWith("history.") ? history(id.slice(8)) : read(id));
    } catch {
      // Invalid or unavailable storage must not prevent startup.
    }
  }

  return { read, write, clear, prune, history, remember };
}

export const searchCache = createSearchCache({
  onClear: () => globalThis.window?.dispatchEvent(new Event(SEARCH_CACHE_EVENT)),
  onHistoryChange: () => globalThis.window?.dispatchEvent(new Event(SEARCH_HISTORY_EVENT)),
});

export function onSearchCacheClear(callback) {
  globalThis.window?.addEventListener(SEARCH_CACHE_EVENT, callback);
  globalThis.window?.addEventListener("storage", (event) => {
    if (event.key === SEARCH_CACHE_SESSION_KEY || event.key === null) callback();
  });
}

export function isSearchSessionError(error) {
  const response = error?.response;
  return response?.status === 401 || [
    "rest_cookie_invalid_nonce",
    "rest_not_logged_in",
    "invalid_nonce",
    "nonce_expired",
  ].includes(response?.data?.code);
}
