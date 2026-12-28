import { api } from "../../app/client.js";
import { normalizePlannedRoute } from "../lib/planned-route.js";
import {
  normalizeLeadPolylines,
  requestLeadPolylineRecords,
} from "../lib/lead-polylines.js";

export async function getLeadPolylineRecords(leadIds, { signal } = {}) {
  return requestLeadPolylineRecords(
    leadIds,
    async (ids) => {
      const response = await api.post(
        "/geows/v1/polylines",
        { lead_ids: ids },
        { signal, timeout: 15000 },
      );
      return response.data;
    },
    { signal },
  );
}

export async function getLeadPolylines(leadIds, options) {
  return normalizeLeadPolylines(await getLeadPolylineRecords(leadIds, options));
}

export async function generateLeadRoute(leadId, { fallbackRoutes } = {}) {
  if (leadId == null || String(leadId).trim() === "") {
    throw new Error("A lead ID is required to generate a route");
  }

  try {
    const response = await api.post(
      "/routing/v4/generate",
      { id: leadId },
      { timeout: 15000 },
    );
    return normalizePlannedRoute(response.data);
  } catch (error) {
    if (
      error.response?.status === 403 &&
      Array.isArray(fallbackRoutes) &&
      fallbackRoutes.length > 0
    ) {
      return normalizePlannedRoute({ routes: fallbackRoutes });
    }
    throw error;
  }
}
