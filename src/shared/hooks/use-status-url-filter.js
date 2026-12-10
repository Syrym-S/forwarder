import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { parseListPage, parseStatusFilter, writeStatusFilter } from "../lib/list-url-filters.js";

export const useStatusUrlFilter = (options, { multiple = false, exclusiveValue } = {}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const statuses = useMemo(
    () => parseStatusFilter(searchParams, options, { multiple, exclusiveValue }),
    [searchParams, options, multiple, exclusiveValue],
  );
  const page = parseListPage(searchParams);

  const setStatuses = useCallback((update) => {
    setSearchParams((previous) => {
      const configuration = { multiple, exclusiveValue };
      const values = typeof update === "function"
        ? update(parseStatusFilter(previous, options, configuration))
        : update;
      return writeStatusFilter(previous, values, options, configuration);
    }, { preventScrollReset: true });
  }, [setSearchParams, options, multiple, exclusiveValue]);

  const setPage = useCallback((value) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (Number.isSafeInteger(value) && value > 1) next.set("page", String(value));
      else next.delete("page");
      return next;
    }, { preventScrollReset: true });
  }, [setSearchParams]);

  const setQueryFilters = useCallback((updates) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.delete("page");
      Object.entries(updates).forEach(([key, value]) => {
        if (value) next.set(key, value);
        else next.delete(key);
      });
      return next;
    }, { preventScrollReset: true });
  }, [setSearchParams]);

  return { statuses, setStatuses, page, setPage, searchParams, setQueryFilters };
};
