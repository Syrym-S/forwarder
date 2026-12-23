import { api } from "../../client";

export const getFactoringsApi = async (params) => {
  const data = await api.get(`/forwarder/v1/factorings`, {
    params,
    headers: {
      // eslint-disable-next-line no-undef
      "X-WP-Nonce": APP_DATA.nonce,
    },
  });

  return data;
};

export const getFactorsApi = async () => {
  const data = await api.get(`/forwarder/v1/factoring/factors`);

  return data;
};

export const searchFactorApi = async (params) => {
  const data = await api.get(`/forwarder/v1/factors/search`, {
    params,
    headers: {
      // eslint-disable-next-line no-undef
      "X-WP-Nonce": APP_DATA.nonce,
    },
  });

  return data;
};

export const searchFinishedLeadsApi = async (params) => {
  const data = await api.get(`/forwarder/v1/leads/factoring/search`, {
    params,
  });

  return data;
};

export const getFactoringDetailsApi = async (index) => {
  const data = await api.get(`/forwarder/v1/factoring/${index}`, {
    headers: {
      // eslint-disable-next-line no-undef
      "X-WP-Nonce": APP_DATA.nonce,
    },
  });

  return data;
};

export const getFactorDetailsApi = async (id) => {
  const data = await api.get(`/forwarder/v1/factor/${id}/factor-setting`);

  return data;
};

export const createFactoringApi = async ({ lead_id, factor_id }) => {
  const data = await api.post(
    `/forwarder/v1/factoring/create`,
    { lead_id, factor_id },
    {
      headers: {
        // eslint-disable-next-line no-undef
        "X-WP-Nonce": APP_DATA.nonce,
      },
    },
  );

  return data;
};

export const acceptFactoringApi = async (factoring_index) => {
  const data = await api.post(
    `/forwarder/v1/factoring/${factoring_index}/accept`,
    null,
    {
      headers: {
        // eslint-disable-next-line no-undef
        "X-WP-Nonce": APP_DATA.nonce,
      },
    },
  );

  return data;
};

export const createFactoringLineApi = async (payload) => {
  const data = await api.post(`/forwarder/v1/factoring/line/create`, payload);

  return data;
};

export const regenerateFactoringApi = async (factoringId) => {
  return api.post(`/forwarder/v1/factoring/${factoringId}/regenerate`, null, {
    headers: {
      // eslint-disable-next-line no-undef
      "X-WP-Nonce": APP_DATA.nonce,
    },
  });
};

export const approvePaimentApi = async (factoring_id) => {
  const data = await api.post(
    `/forwarder/v1/factoring/${factoring_id}/approve-paid`,
    null,
  );

  return data;
};
