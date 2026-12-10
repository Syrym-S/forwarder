export const parseStatusFilter = (search, options, { multiple = false, exclusiveValue } = {}) => {
  const params = new URLSearchParams(search);
  const allowed = new Set(options.map((option) => typeof option === "string" ? option : option.value));
  const statuses = [...new Set([...params.entries()]
    .filter(([key]) => key === "status" || key === "status[]")
    .flatMap(([, value]) => value.split(","))
    .map((value) => value.trim())
    .filter((value) => allowed.has(value)))];

  if (exclusiveValue && statuses.includes(exclusiveValue)) return [exclusiveValue];
  return multiple ? statuses : statuses.slice(0, 1);
};

export const writeStatusFilter = (search, statuses, options, configuration) => {
  const params = new URLSearchParams(search);
  const candidate = new URLSearchParams();
  for (const value of Array.isArray(statuses) ? statuses : [statuses]) {
    candidate.append("status", value ?? "");
  }
  const valid = parseStatusFilter(candidate, options, configuration);
  params.delete("status");
  params.delete("status[]");
  params.delete("page");
  valid.forEach((value) => params.append("status", value));
  return params;
};

export const parseListPage = (search) => {
  const value = new URLSearchParams(search).get("page");
  const page = Number(value);
  return /^\d+$/.test(value ?? "") && Number.isSafeInteger(page) && page > 0 ? page : 1;
};

export const parseUrlDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) return "";
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : "";
};

export const parseDateRange = (search) => {
  const params = new URLSearchParams(search);
  const from = parseUrlDate(params.get("date_from"));
  const to = parseUrlDate(params.get("date_to"));
  return { from, to, valid: !from || !to || from <= to };
};

export const buildStatusListPath = (path, statuses, extra = {}) => {
  const params = new URLSearchParams();
  statuses.forEach((value) => params.append("status", value));
  Object.entries(extra).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  return query ? `${path}?${query}` : path;
};
