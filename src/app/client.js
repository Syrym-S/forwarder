import axios from "axios";
import i18n from "../i18n/index.js";
import { languageParser } from "../shared/helpers/language-parser.js";
import { isSearchSessionError, searchCache } from "../shared/lib/search-cache.js";

export const isStaging = window?.APP_DATA?.mode === "staging";

const baseURL = isStaging
  ? window?.APP_DATA?.rest_url
  : "https://forwarder.360logistics.kz/wp-json";

const nonce = window?.APP_DATA?.nonce || "";

searchCache.prune();

export const api = axios.create({
  baseURL,
  headers: {
    ...(nonce && { "X-WP-Nonce": nonce }),
  },
});

api.interceptors.request.use((config) => {
  config.headers.set(
    "Accept-Language",
    languageParser(i18n.resolvedLanguage || i18n.language),
  );
  return config;
});

let isRedirectingToLogin = false;

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (isSearchSessionError(error) && !isRedirectingToLogin) {
      isRedirectingToLogin = true;
      searchCache.clear();
      window.location.replace(isStaging ? "/staging/auth/login" : "/auth/login");
    }
    return Promise.reject(error);
  },
);
