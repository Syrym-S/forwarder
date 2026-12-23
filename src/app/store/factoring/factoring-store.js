import appI18n from "../../../i18n/index.js";
import { create } from "zustand";
import {
  acceptFactoringApi,
  approvePaimentApi,
  createFactoringApi,
  createFactoringLineApi,
  getFactorDetailsApi,
  getFactoringDetailsApi,
  getFactoringsApi,
  getFactorsApi,
  regenerateFactoringApi,
  searchFactorApi,
  searchFinishedLeadsApi,
} from "./api";

export const useFactoringStore = create((set) => ({
  factorings: [],
  factors: [],
  finishedLeads: [],

  factoringDetails: null,
  factorDetails: null,

  isLoading: false,
  isCreateLoading: false,
  isFactorsLoading: false,
  isApproveLoading: false,
  isFactorDetailsLoading: false,
  isSearchLoading: false,
  isConfirmLoading: false,
  isRegenerateLoading: false,

  error: null,
  count: 0,
  perPage: 1,

  getFactorings: async (params) => {
    try {
      set({ isLoading: true, error: null });

      const response = await getFactoringsApi(params);

      set({
        factorings: response.data.results ?? response.data.data ?? [],
        count: response.data.count ?? response.data.total ?? 0,
        perPage: response.data.per_page ?? 1,
        isLoading: false,
      });

      return response.data;
    } catch (e) {
      set({
        error: e.message,
        isLoading: false,
      });

      throw e;
    }
  },

  getFactors: async () => {
    try {
      set({ isFactorsLoading: true });

      const response = await getFactorsApi();

      set({
        factors: response.data.results,
        isFactorsLoading: false,
      });

      return response.data;
    } catch (e) {
      set({
        error: e.message,
        isFactorsLoading: false,
      });

      throw e;
    }
  },

  searchFactor: async (params) => {
    try {
      set({ isSearchLoading: true, error: null });

      const response = await searchFactorApi(params);

      set({
        factors: response.data.results,
        isSearchLoading: false,
      });

      return response.data;
    } catch (e) {
      set({
        error: e.message,
        isLoading: false,
      });

      throw e;
    }
  },

  searchFinishedLeads: async (params) => {
    try {
      set({ isSearchLoading: true, error: null });

      const response = await searchFinishedLeadsApi(params);

      set({
        finishedLeads: response.data.results,
        isSearchLoading: false,
      });

      return response.data;
    } catch (e) {
      set({
        error: e.message,
        isLoading: false,
      });

      throw e;
    }
  },

  getFactoringDetails: async (index) => {
    try {
      set({ isLoading: true, error: null });

      const response = await getFactoringDetailsApi(index);

      set({
        factoringDetails: response.data,
        isLoading: false,
      });

      return response.data;
    } catch (e) {
      set({
        error: e.message,
        isLoading: false,
      });

      throw e;
    }
  },

  getFactorDetails: async (id) => {
    try {
      set({ isFactorDetailsLoading: true, error: null });

      const response = await getFactorDetailsApi(id);

      set({
        factorDetails: response.data,
        isFactorDetailsLoading: false,
      });

      return response.data;
    } catch (e) {
      set({
        error: e.response.data.message,
        isFactorDetailsLoading: false,
      });

      throw e;
    }
  },

  clearFactoringDetails: () => {
    set({ factoringDetails: null });
  },

  createFactoring: async (payload) => {
    try {
      set({ isCreateLoading: true, error: null });

      const response = await createFactoringApi(payload);

      set({
        isCreateLoading: false,
      });

      return response.data;
    } catch (e) {
      set({
        error: e.response.data.message,
        isCreateLoading: false,
      });

      return e;
    }
  },

  createFactoringLine: async (payload) => {
    try {
      set({ isCreateLoading: true, error: null });

      const response = await createFactoringLineApi(payload);

      set({
        isCreateLoading: false,
      });

      return response.data;
    } catch (e) {
      set({
        error: e.response.data.message,
        isCreateLoading: false,
      });

      console.error("Response:", e.response?.data);
      throw e;
    }
  },

  acceptFactoring: async (factoring_index) => {
    try {
      set({ isConfirmLoading: true, error: null });

      const response = await acceptFactoringApi(factoring_index);

      set({
        isConfirmLoading: false,
      });

      return response.data;
    } catch (e) {
      set({
        error: e.message,
        isLoading: false,
      });

      throw e;
    }
  },

  regenerateFactoring: async (factoringId) => {
    set({ isRegenerateLoading: true, error: null });

    try {
      const response = await regenerateFactoringApi(factoringId);
      return response.data;
    } catch (e) {
      set({
        error:
          e.response?.data?.message ||
          e.message ||
          appI18n.t("ui.document_regeneration_failed"),
      });
      throw e;
    } finally {
      set({ isRegenerateLoading: false });
    }
  },

  approvePaiment: async (factoring_id) => {
    try {
      set({ isApproveLoading: true, error: null });

      const response = await approvePaimentApi(factoring_id);

      set({
        isApproveLoading: false,
      });

      return response.data;
    } catch (e) {
      set({
        error: e.message,
        isApproveLoading: false,
      });

      throw e;
    }
  },
}));
