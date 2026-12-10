import { create } from "zustand";
import {
  getCustomers,
  getCustomerDetailsApi,
  searchCustomerApi,
  createCustomerApi,
} from "./api";

export const useCustomerStore = create((set) => ({
  customers: [],

  inviteLink: null,
  customerDetails: null,

  isLoading: false,
  isDetailsLoading: false,

  error: null,
  count: 0,
  perPage: 1,

  getCustomers: async (params) => {
    try {
      set({ isLoading: true, error: null });

      const response = await getCustomers(params);

      set({
        customers: response.data.results,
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

  clearCustomerDetails: () => {
    set({ customerDetails: null });
  },

  getCustomerDetails: async (customer_id) => {
    try {
      set({ isDetailsLoading: true, error: null });

      const response = await getCustomerDetailsApi(customer_id);

      set({
        customerDetails: response.data,
        isDetailsLoading: false,
      });
    } catch (e) {
      set({
        error: e.message,
        isDetailsLoading: false,
      });
    }
  },

  searchCustomers: async (params) => {
    try {
      set({ isLoading: true, error: null });

      const response = await searchCustomerApi(params);

      set({
        customers: response.data.results,
        count: response.data.count ?? response.data.results.length,
        perPage: response.data.per_page ?? (response.data.results.length || 1),
        isLoading: false,
      });
    } catch (e) {
      set({
        error: e.message,
        isLoading: false,
      });
    }
  },

  createCustomer: async (payload) => {
    try {
      set({ isLoading: true, error: null });

      const response = await createCustomerApi(payload);

      set({
        inviteLink: response.data.invite_link,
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
}));
