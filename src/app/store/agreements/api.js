import { api } from "../../client";

const path = "/forwarder/v1/agreements";
const config = { withCredentials: true };
const agreementPath = (id) => `${path}/${encodeURIComponent(id)}`;

export async function getAgreementsApi(params) {
  const response = await api.get(path, { ...config, params });
  return response.data;
}

export async function getAgreementApi(id, signal) {
  const response = await api.get(agreementPath(id), { ...config, signal });
  return response.data.data;
}

export async function getAgreementFileApi(id, signal) {
  const response = await api.get(`${agreementPath(id)}/file`, {
    ...config, signal, responseType: "blob",
  });
  if (response.data.type && !response.data.type.includes("application/pdf") &&
      !response.data.type.includes("application/octet-stream")) {
    throw new Error("Invalid PDF response");
  }
  return new Blob([response.data], { type: "application/pdf" });
}

export async function getAgreementCounterpartiesApi(role, query, signal) {
  const response = await api.get(`${path}/counterparties`, {
    ...config, signal, params: { role, q: query || undefined, limit: 20 },
  });
  return response.data.results ?? [];
}

export async function createAgreementApi(file, participants, role, isSignable = false, title = "") {
  const form = new FormData();
  form.append("file", file);
  form.append("title", title.trim());
  form.append("role", role);
  participants.forEach((participant) => form.append("participants[]", participant.id));
  form.append("is_signable", String(isSignable));
  const response = await api.post(path, form, config);
  return response.data.data;
}

export async function actOnAgreementApi(id, action) {
  if (!["accept", "deny", "leave"].includes(action)) throw new Error("Invalid agreement action");
  const response = await api.post(`${agreementPath(id)}/${action}`, {}, config);
  return response.data.data;
}

export async function updateAgreementApi(id, file) {
  const form = new FormData();
  if (file) form.append("file", file);
  const response = await api.post(`${agreementPath(id)}/resend`, form, config);
  return response.data.data;
}
