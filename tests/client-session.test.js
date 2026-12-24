import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import axios from "axios";
import { languageParser } from "../src/shared/helpers/language-parser.js";
import { isSearchSessionError } from "../src/shared/lib/search-cache.js";

const clientSource = readFileSync(new URL("../src/app/client.js", import.meta.url), "utf8")
  .replace(/^import .*;\r?\n/gm, "")
  .replace(/^export /gm, "");

function setup(mode = "production") {
  const redirects = [];
  let cacheClears = 0;
  const api = runInNewContext(`${clientSource}\napi;`, {
    axios,
    i18n: { resolvedLanguage: "ru" },
    languageParser,
    isSearchSessionError,
    searchCache: { prune() {}, clear() { cacheClears += 1; } },
    window: {
      APP_DATA: { mode, nonce: "test-nonce", rest_url: "https://example.com/staging/wp-json" },
      location: { replace(url) { redirects.push(url); } },
    },
  });
  return { api, redirects, cacheClears: () => cacheClears };
}

function rejectRequest(api, error) {
  return api.get("/test", { adapter: () => Promise.reject(error) });
}

for (const mode of ["production", "staging"]) {
  for (const response of [
    { status: 401 },
    { status: 403, data: { code: "rest_cookie_invalid_nonce" } },
    { status: 403, data: { code: "rest_not_logged_in" } },
    { status: 403, data: { code: "invalid_nonce" } },
    { status: 403, data: { code: "nonce_expired" } },
  ]) {
    test(`${mode}: ${response.data?.code || response.status} redirects to login`, async () => {
      const { api, redirects, cacheClears } = setup(mode);
      const error = { response };
      await assert.rejects(rejectRequest(api, error), (caught) => caught === error);
      assert.deepEqual(redirects, [mode === "staging" ? "/staging/auth/login" : "/auth/login"]);
      assert.equal(cacheClears(), 1);
    });
  }
}

test("concurrent session failures redirect and clear the cache only once", async () => {
  const { api, redirects, cacheClears } = setup();
  const errors = [
    { response: { status: 401 } },
    { response: { status: 403, data: { code: "rest_cookie_invalid_nonce" } } },
  ];
  await Promise.all(errors.map((error) =>
    assert.rejects(rejectRequest(api, error), (caught) => caught === error)));
  assert.deepEqual(redirects, ["/auth/login"]);
  assert.equal(cacheClears(), 1);
});

test("permission, validation, server and network errors keep their original behavior", async () => {
  const { api, redirects, cacheClears } = setup();
  for (const error of [
    { response: { status: 403, data: { message: "Invalid password" } } },
    { response: { status: 403, data: { code: "rest_forbidden" } } },
    { response: { status: 422 } },
    { response: { status: 500 } },
    new Error("Network Error"),
    new axios.CanceledError(),
  ]) {
    await assert.rejects(rejectRequest(api, error), (caught) => caught === error);
  }
  assert.deepEqual(redirects, []);
  assert.equal(cacheClears(), 0);
});

test("successful requests preserve response, nonce and language headers", async () => {
  const { api, redirects, cacheClears } = setup();
  const response = { status: 200, data: { success: true } };
  const result = await api.get("/test", {
    adapter: async (config) => {
      assert.equal(config.headers.get("X-WP-Nonce"), "test-nonce");
      assert.equal(config.headers.get("Accept-Language"), "ru_RU");
      return response;
    },
  });
  assert.equal(result, response);
  assert.deepEqual(redirects, []);
  assert.equal(cacheClears(), 0);
});
