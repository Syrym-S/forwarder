import { normalizePlannedRoute } from "./planned-route.js";

export async function requestLeadPolylineRecords(leadIds, requestBatch, { signal } = {}) {
  const ids = [...new Set(
    leadIds
      .filter((id) => id != null && String(id).trim() !== "")
      .map((id) => String(id).trim()),
  )];
  const records = [];

  for (let offset = 0; offset < ids.length; offset += 50) {
    signal?.throwIfAborted();
    const batch = await requestBatch(ids.slice(offset, offset + 50));
    signal?.throwIfAborted();
    if (!Array.isArray(batch)) {
      throw new Error("Polyline service returned an invalid response");
    }
    records.push(...batch);
  }

  return records;
}

export function normalizeLeadPolylines(response) {
  if (!Array.isArray(response)) {
    throw new Error("Polyline service returned an invalid response");
  }

  const routes = new Map();
  for (const item of response) {
    if (item?.status !== "ok" && item?.status !== "no_tracking") continue;
    const leadId = item.lead_id;
    if (leadId == null || String(leadId).trim() === "") continue;

    try {
      routes.set(String(leadId), normalizePlannedRoute({ polyline: item.route_polyline }));
    } catch {
      // A missing or invalid polyline must not hide the other leads' routes.
    }
  }
  return routes;
}
