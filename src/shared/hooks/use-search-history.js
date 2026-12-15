import { useEffect, useState } from "react";
import {
  searchCache,
  SEARCH_CACHE_EVENT,
  SEARCH_CACHE_PREFIX,
  SEARCH_CACHE_SESSION_KEY,
  SEARCH_HISTORY_EVENT,
} from "../lib/search-cache.js";

export function useSearchHistory(id) {
  const [snapshot, setSnapshot] = useState(() => ({ id, entries: searchCache.history(id) }));
  const entries = snapshot.id === id ? snapshot.entries : searchCache.history(id);

  useEffect(() => {
    const refresh = () => setSnapshot({ id, entries: searchCache.history(id) });
    const handleStorage = (event) => {
      if (event.key === null || event.key === SEARCH_CACHE_SESSION_KEY
        || event.key === `${SEARCH_CACHE_PREFIX}query.${encodeURIComponent(`history.${id}`)}`) refresh();
    };
    window.addEventListener(SEARCH_CACHE_EVENT, refresh);
    window.addEventListener(SEARCH_HISTORY_EVENT, refresh);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", refresh);
    const timer = entries.length
      ? setTimeout(refresh, Math.max(0, Math.min(...entries.map((entry) => entry.expiresAt)) - Date.now()))
      : undefined;
    return () => {
      window.removeEventListener(SEARCH_CACHE_EVENT, refresh);
      window.removeEventListener(SEARCH_HISTORY_EVENT, refresh);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", refresh);
      clearTimeout(timer);
    };
  }, [id, entries]);

  return entries;
}
