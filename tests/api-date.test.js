import assert from "node:assert/strict";
import test from "node:test";
import {
  formatApiDate,
  localizeApiDate,
  parseApiDate,
} from "../src/shared/helpers/api-date.js";
import {
  formatFactoringLineDate,
  getFactoringLineDate,
} from "../src/shared/helpers/factoring/factoring-line.js";

const sameInstant = [
  { date: "2026-12-22 05:00:00.000000", timezone_type: 3, timezone: "UTC" },
  "2026-12-22T05:00:00+00:00",
  "2026-12-22 05:00:00",
  "2026-12-22T10:00:00+05:00",
  "2026-12-22T05:00:00Z",
  { date: "2026-12-22 10:00:00.000000", timezone_type: 3, timezone: "Asia/Almaty" },
  { date: "2026-12-22 08:00:00.000000", timezone_type: 3, timezone: "Europe/Moscow" },
  { date: "2026-12-22 10:00:00.000000", timezone_type: 1, timezone: "+05:00" },
  new Date("2026-12-22T05:00:00Z"),
];

test("old and new API formats represent the same instant and display Almaty time", () => {
  for (const input of sameInstant) {
    assert.equal(parseApiDate(input)?.toISOString(), "2026-12-22T05:00:00.000Z");
    assert.equal(formatApiDate(input), "22.12.2026 10:00");
    assert.equal(localizeApiDate(input, "en-GB"), "22/12/2026, 10:00:00");
  }
});

test("explicit offsets take precedence over the object's timezone", () => {
  assert.equal(formatApiDate({
    date: "2026-12-22T10:00:00+05:00",
    timezone: "UTC",
  }), "22.12.2026 10:00");
  assert.equal(formatApiDate("2026-12-22T10:00:00+0500"), "22.12.2026 10:00");
});

test("PHP microseconds are truncated to JavaScript milliseconds", () => {
  assert.equal(parseApiDate({
    date: "2026-12-22 05:00:00.123456", timezone: "UTC",
  })?.toISOString(), "2026-12-22T05:00:00.123Z");
});

test("null and invalid dates never become today's date or the Unix epoch", () => {
  for (const input of [null, undefined, "", " ", "invalid", {}, { date: null },
    { date: "" }, true, false, 0, new Date(NaN),
    { date: "2026-12-22 05:00:00", timezone: "Invalid/Zone" }]) {
    assert.equal(parseApiDate(input), null);
    assert.equal(formatApiDate(input), "—");
    assert.equal(localizeApiDate(input, "en-GB"), "—");
    assert.equal(getFactoringLineDate(input), null);
  }
  assert.equal(formatApiDate(null, "YYYY", ""), "");
  assert.equal(localizeApiDate(null, "en-GB", {}, ""), "");
});

test("Almaty calendar dates roll over independently of the browser timezone", () => {
  assert.equal(formatApiDate("2026-12-22 21:30:00"), "23.12.2026 02:30");
  assert.equal(formatApiDate("2026-12-23T02:30:00+05:00", "YYYY/MM/DD"), "2026/12/23");
});

test("IANA zones account for source daylight saving and Almaty's historical offset", () => {
  assert.equal(formatApiDate({
    date: "2026-07-22 01:00:00", timezone: "America/New_York",
  }), "22.07.2026 10:00");
  assert.equal(formatApiDate("2023-12-22T05:00:00Z"), "22.12.2023 11:00");
});

test("factoring lines keep real instants for sorting and Almaty dates for display/export", () => {
  for (const input of sameInstant) {
    const date = getFactoringLineDate(input);
    assert.equal(date.toISOString(), "2026-12-22T05:00:00.000Z");
    assert.equal(formatFactoringLineDate(input), "22.12.2026 10:00");
    assert.equal(formatFactoringLineDate(date), "22.12.2026 10:00");
  }
  const sorted = [null, "2026-12-22T11:00:00+05:00", sameInstant[0]]
    .sort((a, b) => (parseApiDate(b)?.valueOf() ?? -Infinity) -
      (parseApiDate(a)?.valueOf() ?? -Infinity));
  assert.equal(sorted[0], "2026-12-22T11:00:00+05:00");
  assert.equal(sorted[2], null);
});
