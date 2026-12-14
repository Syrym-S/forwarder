import axios from "axios";
import i18n from "../i18n/index.js";
import { languageParser } from "../shared/helpers/language-parser.js";

export const isStaging = window?.APP_DATA?.mode === "staging";

const baseURL = isStaging
  ? window?.APP_DATA?.rest_url
  : "https://forwarder.360logistics.kz/wp-json";

const nonce = window?.APP_DATA?.nonce || "";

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
