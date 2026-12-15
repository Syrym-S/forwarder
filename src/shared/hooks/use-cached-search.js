import { useCallback, useEffect, useRef, useState } from "react";
import {
  searchCache,
  SEARCH_CACHE_EVENT,
  SEARCH_CACHE_SESSION_KEY,
  SEARCH_CACHE_TTL,
} from "../lib/search-cache.js";

function readQuery(id, initialValue) {
  const entry = searchCache.read(id);
  if (typeof entry?.value === "string") searchCache.history(id);
  return typeof entry?.value === "string"
    ? entry
    : { value: initialValue, expiresAt: null };
}

// IDs are stable across page visits and distinct for every search field.
export function useCachedSearch(id, initialValue = "") {
  const historyTimer = useRef();
  const [state, setState] = useState(() => ({
    id,
    ...readQuery(id, initialValue),
  }));
  const current = state.id === id
    ? state
    : { id, ...readQuery(id, initialValue) };

  const setValue = useCallback((value) => {
    clearTimeout(historyTimer.current);
    historyTimer.current = setTimeout(() => searchCache.remember(id, value), 1000);
    const entry = searchCache.write(id, value);
    setState({ id, value, expiresAt: entry?.expiresAt ?? (Date.now() + SEARCH_CACHE_TTL) });
  }, [id]);

  useEffect(() => () => clearTimeout(historyTimer.current), [id]);

  useEffect(() => {
    const reset = () => {
      clearTimeout(historyTimer.current);
      setState({ id, value: initialValue, expiresAt: null });
    };
    const handleStorage = (event) => {
      if (event.key === SEARCH_CACHE_SESSION_KEY || event.key === null) reset();
    };
    window.addEventListener(SEARCH_CACHE_EVENT, reset);
    window.addEventListener("storage", handleStorage);
    const timer = current.expiresAt
      ? setTimeout(() => {
          searchCache.read(id);
          reset();
        }, Math.max(0, current.expiresAt - Date.now()))
      : undefined;
    return () => {
      window.removeEventListener(SEARCH_CACHE_EVENT, reset);
      window.removeEventListener("storage", handleStorage);
      clearTimeout(timer);
    };
  }, [id, initialValue, current.expiresAt]);

  return [current.value, setValue];
}
