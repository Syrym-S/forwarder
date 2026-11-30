import { create } from "zustand";
import { getAppDataFeaturesApi } from "./api";

export const useAppDataFeaturesStore = create((set) => ({
  features: null,
  isFeaturesLoading: false,
  error: null,

  getAppDataFeatures: async () => {
    set({ isFeaturesLoading: true, error: null });

    try {
      const features = await getAppDataFeaturesApi();
      set({ features });
      return features;
    } catch (error) {
      set({ error: error.message });
      throw error;
    } finally {
      set({ isFeaturesLoading: false });
    }
  },
}));
