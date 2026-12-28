function getCredentials(value) {
  const token = typeof value?.token === "string" ? value.token.trim() : "";
  const url = typeof value?.url === "string" ? value.url.trim() : "";
  return token && url ? { token, url } : null;
}

export function getLeadTrackingNoticeKey({ hasTracking, isTripNotStarted, status, polyline }) {
  const hasRecordedPolyline = typeof polyline === "string" && polyline.trim() !== "";
  if (hasTracking || hasRecordedPolyline) return null;
  if (isTripNotStarted) return "dashboard.trip_not_started";
  if (status === "ok") return "dashboard.driver_tracking_disabled";
  if (status === "no_tracking") return "dashboard.server_geotracking_unavailable";
  return "dashboard.no_geotracking_record";
}

export async function loadLeadTracking({ tracking, requestRecord, requestToken, requestTracking, signal }) {
  if (requestRecord) {
    try {
      const record = await requestRecord();
      signal?.throwIfAborted();
      if (record?.status !== "ok" && record?.status !== "no_tracking") {
        throw new Error("Сервис не вернул запись геотрекинга перевозки");
      }
      if (record.status === "ok" && typeof record.polyline !== "string") {
        throw new Error("Сервис не вернул полилайн геотрекинга");
      }
      return {
        access: { token: record.token },
        record: { ...record, encoding: record.encoding ?? "google" },
      };
    } catch (error) {
      if (signal?.aborted) throw error;
    }
  }

  const savedAccess = getCredentials(tracking);
  if (savedAccess) {
    try {
      const response = await requestTracking(savedAccess);
      return { access: savedAccess, response, record: response.data.data };
    } catch (error) {
      if (signal?.aborted) throw error;
    }
  }

  const access = getCredentials(await requestToken());
  if (!access) throw new Error("Сервис не вернул токен или URL геотрекинга");
  const response = await requestTracking(access);
  return { access, response, record: response.data.data };
}
