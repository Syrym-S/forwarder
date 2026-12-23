import { create } from "zustand";
import {
  banDriverApi,
  createDriverApi,
  getDriverDetailsApi,
  getDriversApi,
  regenerateLinkApi,
  searchDriverApi,
} from "./api";

export const useDriverStore = create((set) => ({
  drivers: [],

  inviteLink: null,
  driverDetails: null,

  isLoading: false,
  isDetailsLoading: false,
  isBanLoading: false,
  isLinkLoading: false,

  error: null,
  count: 0,
  perPage: 1,

  getDrivers: async (params) => {
    try {
      set({ isLoading: true, error: null });

      const response = await getDriversApi(params);

      set({
        drivers: response.data.results,
        count: response.data.count,
        perPage: response.data.per_page,
        isLoading: false,
      });
    } catch (e) {
      set({
        error: e.message,
        isLoading: false,
      });
    }
  },

  getDriverDetails: async (driver_id) => {
    try {
      set({ isDetailsLoading: true, error: null });

      const response = await getDriverDetailsApi(driver_id);

      set({
        driverDetails: response.data,
        isDetailsLoading: false,
      });
    } catch (e) {
      set({
        error: e.message,
        isDetailsLoading: false,
      });
    }
  },

  clearDriverDetails: () => {
    set({ driverDetails: null });
  },

  searchDriver: async (params) => {
    try {
      set({ isLoading: true, error: null });

      const response = await searchDriverApi(params);

      set({
        drivers: response.data.results,
        isLoading: false,
      });
    } catch (e) {
      set({
        error: e.message,
        isLoading: false,
      });
    }
  },

  createDriver: async (payload) => {
    try {
      set({ isLoading: true, error: null });

      const response = await createDriverApi(payload);

      set({
        inviteLink: response.data.credentials?.login_url ?? response.data.login_url ?? null,
        isLoading: false,
      });
      return response;
    } catch (e) {
      set({
        error: e.response?.data?.message || e.message,
        isLoading: false,
      });

      throw e;
    }
  },

  clearInviteLink: () => {
    set({ inviteLink: null });
  },

  banDriver: async (payload, id) => {
    try {
      set({ isBanLoading: true, error: null });

      await banDriverApi(payload, id);

      set({
        isBanLoading: false,
      });
    } catch (e) {
      set({
        error: e.response?.data?.message || e.message,
        isBanLoading: false,
      });

      throw e;
    }
  },

  regenerateDriverLink: async (payload, id) => {
    try {
      set({ isLinkLoading: true, error: null });

      const response = await regenerateLinkApi(payload, id);

      set({
        isLinkLoading: false,
      });
      return response;
    } catch (e) {
      set({
        error: e.response?.data?.message || e.message,
        isLinkLoading: false,
      });

      throw e;
    }
  },
}));
