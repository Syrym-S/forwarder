import dayjs from "dayjs";
import { buildStatusListPath, parseUrlDate } from "../../../shared/lib/list-url-filters.js";

export const getCompletedLeadsPath = (filter, now = dayjs()) => {
  const period = ["day", "week", "month", "year"].includes(filter?.period) ? filter.period : "month";
  const from = filter?.period === "custom" ? parseUrlDate(filter.from) : now.startOf(period).format("YYYY-MM-DD");
  const to = filter?.period === "custom" ? parseUrlDate(filter.to) : now.format("YYYY-MM-DD");
  const dates = from && to && from <= to ? { date_from: from, date_to: to } : {};
  return buildStatusListPath("/history-leads", ["finished"], dates);
};
