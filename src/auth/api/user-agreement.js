import { api } from "./client.js";

export const getUserAgreementRequest = (role, signal, client = api) =>
  client.get(`/${role}/user-agreement`, {
    baseURL: client.defaults.baseURL || "/wp-json/",
    signal,
  });
