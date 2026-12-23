import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";

dayjs.extend(utc);
dayjs.extend(timezone);

export const ALMATY_TIME_ZONE = "Asia/Almaty";

// Only use for the API fields covered by the date migration. Naive strings in
// those fields are legacy UTC; auction schedules and other local dates differ.
export function parseApiDate(value) {
  if (value == null || value === "") return null;

  try {
    let date;
    if (value instanceof Date) {
      date = dayjs(value);
    } else {
      const raw = typeof value === "object" ? value.date : value;
      if (typeof raw !== "string" || !raw.trim()) return null;

      // PHP serializes microseconds; JavaScript dates have millisecond precision.
      const normalized = raw.trim().replace(" ", "T").replace(/(\.\d{3})\d+/, "$1");
      if (/(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized)) {
        date = dayjs(normalized);
      } else {
        const sourceZone = value.timezone || "UTC";
        if (/^[+-]\d{2}:?\d{2}$/.test(sourceZone)) {
          date = dayjs(`${normalized}${sourceZone}`);
        } else {
          date = dayjs.tz(normalized, sourceZone);
        }
      }
    }

    return date.isValid() ? date.tz(ALMATY_TIME_ZONE) : null;
  } catch {
    return null;
  }
}

export function formatApiDate(value, format = "DD.MM.YYYY HH:mm", emptyValue = "—") {
  return parseApiDate(value)?.format(format) ?? emptyValue;
}

export function localizeApiDate(value, locale, options = {}, emptyValue = "—") {
  const date = parseApiDate(value);
  return date
    ? date.toDate().toLocaleString(locale, { ...options, timeZone: ALMATY_TIME_ZONE })
    : emptyValue;
}
