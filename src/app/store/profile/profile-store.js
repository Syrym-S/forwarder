import { create } from "zustand";
import appI18n from "../../../i18n/index.js";
import { acceptUserAgreementApi } from "../agreement/user-agreement-api.js";
import { createUserAgreementAcceptance, getProfileUserAgreement, getUserAgreementState } from "../../../services/user-agreement.js";
import {
  deleteAvatarApi,
  editProfileApi,
  getLegalDocumentsApi,
  getProfileDataApi,
  uploadAvatarApi,
  uploadLegalDocumentsApi,
} from "./api";

let profileRequestId = 0;

export const useProfileStore = create((set, get) => ({
  profileData: null,
  legalDocuments: null,
  uploadAvatarError: null,
  isProfileLoading: false,
  isAvatarLoading: false,
  isLegalDocumentsLoading: false,
  isLanguageSaving: false,
  languageSaveError: false,
  isAdvertisementPushSaving: false,
  advertisementPushSaveError: false,
  isUserAgreementSaving: false,
  userAgreementSaveError: false,

  acceptUserAgreement: async (versionId) => {
    if (get().isUserAgreementSaving) return false;
    set({ isUserAgreementSaving: true, userAgreementSaveError: false });
    try {
      await saveUserAgreement(versionId);
      return true;
    } catch {
      set({ userAgreementSaveError: true });
      return false;
    } finally {
      set({ isUserAgreementSaving: false });
    }
  },

  setAdvertisementPushEnabled: async (enabled) => {
    if (!get().profileData || get().isAdvertisementPushSaving) return false;
    set({ isAdvertisementPushSaving: true, advertisementPushSaveError: false });
    try {
      await editProfileApi({ advertisementPushEnabled: enabled });
      set((state) => ({
        profileData: {
          ...state.profileData,
          advertisementPushEnabled: enabled,
        },
      }));
      return true;
    } catch {
      set({ advertisementPushSaveError: true });
      return false;
    } finally {
      set({ isAdvertisementPushSaving: false });
    }
  },

  changeLanguage: async (value) => {
    if (get().isLanguageSaving) return;
    const language = value === "kz" ? "kk" : value;
    set({ isLanguageSaving: true, languageSaveError: false });
    try {
      await appI18n.changeLanguage(language);
      localStorage.setItem("language", language);
      await editProfileApi({ language });
      set((state) => ({
        profileData: state.profileData ? { ...state.profileData, language } : null,
      }));
    } catch {
      set({ languageSaveError: true });
    } finally {
      set({ isLanguageSaving: false });
    }
  },

  getProfileData: async () => {
    const requestId = ++profileRequestId;
    try {
      set({ isProfileLoading: true, error: null });

      const response = await getProfileDataApi();

      if (requestId === profileRequestId) {
        set({ profileData: response, isProfileLoading: false, error: null });
      }

      return response;
    } catch (e) {
      if (requestId === profileRequestId) {
        set({
          error: e.message,
          isProfileLoading: false,
        });
      }

      throw e;
    }
  },

  editProfileData: async (payload) => {
    try {
      set({ isProfileLoading: true, error: null });

      const response = await editProfileApi(payload);

      set({ isProfileLoading: false, error: null });

      return response;
    } catch (e) {
      set({
        error: e.message,
        isProfileLoading: false,
      });

      throw e;
    }
  },

  uploadAvatar: async (payload) => {
    try {
      set({ isAvatarLoading: true, uploadAvatarError: null });

      const response = await uploadAvatarApi(payload);

      set({ isAvatarLoading: false, uploadAvatarError: null });

      return response;
    } catch (e) {
      set({
        uploadAvatarError: e.response.data.message,
        isAvatarLoading: false,
      });

      throw e;
    }
  },

  deleteAvatar: async () => {
    try {
      set({ isAvatarLoading: true, error: null });

      const response = await deleteAvatarApi();

      set({ isAvatarLoading: false, error: null });

      return response;
    } catch (e) {
      set({
        error: e.message,
        isAvatarLoading: false,
      });

      throw e;
    }
  },

  getLegalDocuments: async () => {
    try {
      set({ isLegalDocumentsLoading: true, error: null });

      const response = await getLegalDocumentsApi();

      set({
        legalDocuments: response.documents,
        isLegalDocumentsLoading: false,
        error: null,
      });

      return response;
    } catch (e) {
      set({
        error: e.message,
        isAvatarLisLegalDocumentsLoadingoading: false,
      });

      throw e;
    }
  },

  uploadLegalDocuments: async (
    registrationDocumentsToUpload,
    employerDocumentToUpload,
  ) => {
    try {
      set({ isLegalDocumentsLoading: true, error: null });

      const response = await uploadLegalDocumentsApi(
        registrationDocumentsToUpload,
        employerDocumentToUpload,
      );

      set({
        isLegalDocumentsLoading: false,
        error: null,
      });

      return response;
    } catch (e) {
      set({
        error: e.message,
        isAvatarLisLegalDocumentsLoadingoading: false,
      });

      throw e;
    }
  },
}));

const saveUserAgreement = createUserAgreementAcceptance({
  save: acceptUserAgreementApi,
  refresh: () => useProfileStore.getState().getProfileData(),
  isActual: (profile, versionId) => {
    const state = getUserAgreementState(getProfileUserAgreement(profile));
    return state.isActual && state.versionId === versionId;
  },
});
