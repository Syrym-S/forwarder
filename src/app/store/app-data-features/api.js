import { api } from "../../client";

export const getAppDataFeaturesApi = async () => {
  try {
    const response = await api.get("forwarder/v1/features", {
      withCredentials: true,
    });

    return response.data;
  } catch (error) {
    console.error("Ошибка загрузки features:", error.message);
    throw error;
  }
};
