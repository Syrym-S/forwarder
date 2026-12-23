import appI18n from "../../../i18n/index.js";
import { create } from "zustand";
import { getChatsApi } from "./api";

export const useSoketLeadMessagesStore = create((set) => ({
  leadMessages: [],
  chats: [],
  count: 0,
  isChatsLoading: false,
  chatsError: null,

  getChats: async () => {
    set({ isChatsLoading: true, chatsError: null });
    try {
      const response = await getChatsApi();
      const chats = response.data?.results;
      if (!Array.isArray(chats)) throw new Error(appI18n.t("ui.invalid_chat_list_response"));
      set({ chats, count: response.data.count ?? chats.length, isChatsLoading: false });
    } catch (error) {
      set({ isChatsLoading: false, chatsError: error.response?.data?.message || error.message });
    }
  },

  addMessage: (message) => {
    set((state) => ({
      leadMessages: [...state.leadMessages, message],
    }));
  },
}));
