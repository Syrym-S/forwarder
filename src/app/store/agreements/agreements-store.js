import { create } from "zustand";
import { getAgreementsApi } from "./api";
import { collectAgreements, normalizeAgreement } from "../../../shared/lib/agreements";

let pendingRequest;

export const useAgreementsStore = create((set, get) => ({
  agreements: [],
  isLoading: false,
  isLoaded: false,
  error: null,
  revision: 0,

  load: (force = false) => {
    if (pendingRequest) return pendingRequest;
    if (get().isLoaded && !force) return Promise.resolve();
    const revision = get().revision;
    const original = new Map(get().agreements.map((agreement) => [String(agreement.id), agreement]));
    set({ isLoading: true, error: null });
    pendingRequest = collectAgreements(getAgreementsApi)
      .then((agreements) => {
        // Do not overwrite an answer/upload completed while this request was in flight.
        if (get().revision === revision) set({ agreements });
        else {
          const merged = new Map(agreements.map((agreement) => [String(agreement.id), agreement]));
          get().agreements.forEach((agreement) => {
            if (original.get(String(agreement.id)) !== agreement) merged.set(String(agreement.id), agreement);
          });
          set({ agreements: [...merged.values()] });
        }
        set({ isLoaded: true });
      })
      .catch((error) => set({ error: error.response?.data?.message || error.message }))
      .finally(() => {
        pendingRequest = null;
        set({ isLoading: false });
      });
    return pendingRequest;
  },

  upsert: (agreement) => set((state) => ({
    agreements: [normalizeAgreement(agreement), ...state.agreements.filter((item) => String(item.id) !== String(agreement.id))],
    revision: state.revision + 1,
  })),
}));
