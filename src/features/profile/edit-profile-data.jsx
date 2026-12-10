import { useTranslation } from "react-i18next";
import React, { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import UploadAvatar from "../../components/profile/upload-avatar";
import EditCompanyFileds from "../../components/profile/edit-company-fileds";
import EditBankDetails from "../../components/profile/edit-bank-details";
import EditContactPerson from "../../components/profile/edit-contact-person";
import EditPassword from "../../components/profile/edit-password";
import EditDocumentDetails from "../../components/profile/edit-document-details";
import { Box, Button, CircularProgress } from "@mui/material";
import { useProfileStore } from "../../app/store/profile/profile-store";
import { mapProfileFormToChangedApi } from "../profile-edit/profile-form-helpers";
import RenderErrorContext from "../../shared/ui/errors/render-error-context";
import { useAppDataFeaturesStore } from "../../app/store/app-data-features/app-data-features-store";

const EditProfileForm = ({ profileData, legalDocuments }) => {
  const { t } = useTranslation();

  const features = useAppDataFeaturesStore((state) => state.features);

  const [registrationDocumentsToUpload, setRegistrationDocumentsToUpload] =
    useState(null);
  const [employerDocumentToUpload, setEmployerDocumentToUpload] =
    useState(null);
  const uploadAvatarError = useProfileStore((state) => state.uploadAvatarError);
  const uploadLegalDocuments = useProfileStore(
    (state) => state.uploadLegalDocuments,
  );

  const hasToAddRegistrationDocuments = features?.registration_documents;

  const editProfileData = useProfileStore((state) => state.editProfileData);
  const getProfileData = useProfileStore((state) => state.getProfileData);
  const getLegalDocuments = useProfileStore((state) => state.getLegalDocuments);
  const uploadAvatar = useProfileStore((state) => state.uploadAvatar);
  const deleteAvatar = useProfileStore((state) => state.deleteAvatar);

  const [selectedImg, setSelectedImg] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isAvatarRemoved, setIsAvatarRemoved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Push is saved separately; changing it must not reset unsaved profile fields.
  const profileFormValues = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(profileData || {}).filter(
          ([key]) =>
            key !== "pushEnabled" && key !== "advertisementPushEnabled",
        ),
      ),
    [profileData],
  );

  const {
    control,
    handleSubmit,
    setValue,
    formState: { isDirty },
  } = useForm({
    values: profileFormValues,
  });

  const formValues = useWatch({ control });

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const handleAvatarChange = (file) => {
    setSelectedImg(file);
    setPreview(URL.createObjectURL(file));
    setIsAvatarRemoved(false);
  };

  const handleClearAvatar = () => {
    setSelectedImg(null);
    setPreview(null);
    setIsAvatarRemoved(Boolean(profileData?.avatar));
  };

  const onEditSubmit = async (data) => {
    setIsSubmitting(true);

    try {
      const payload = mapProfileFormToChangedApi(data, profileData);

      const isProfileChanged = Object.keys(payload).length > 0;

      if (isProfileChanged) {
        await editProfileData(payload);
      }

      if (registrationDocumentsToUpload || employerDocumentToUpload) {
        await uploadLegalDocuments(
          registrationDocumentsToUpload,
          employerDocumentToUpload,
        );
      }

      if (selectedImg) {
        await uploadAvatar({
          file: selectedImg,
          name: selectedImg.name,
          context: "avatar",
        });
      } else if (isAvatarRemoved) {
        await deleteAvatar();
      }

      await getProfileData();
      await getLegalDocuments();

      setSelectedImg(null);
      setPreview(null);
      setIsAvatarRemoved(false);

      setValue("registration_document", null);
      setValue("employer_document", null);

      setRegistrationDocumentsToUpload(null);
      setEmployerDocumentToUpload(null);
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <>
      <UploadAvatar
        formValues={formValues}
        selectedImg={selectedImg}
        preview={preview}
        isAvatarRemoved={isAvatarRemoved}
        onAvatarChange={handleAvatarChange}
        handleClearAvatar={handleClearAvatar}
        disabled={isSubmitting}
      />

      {uploadAvatarError && <RenderErrorContext error={uploadAvatarError} />}

      <EditCompanyFileds control={control} />

      <EditBankDetails control={control} />

      <EditContactPerson control={control} />

      <EditPassword control={control} />

      {hasToAddRegistrationDocuments && (
        <EditDocumentDetails
          setValue={setValue}
          isSubmitting={isSubmitting}
          legalDocuments={legalDocuments}
          registrationDocumentsToUpload={registrationDocumentsToUpload}
          employerDocumentToUpload={employerDocumentToUpload}
          setRegistrationDocumentsToUpload={setRegistrationDocumentsToUpload}
          setEmployerDocumentToUpload={setEmployerDocumentToUpload}
          control={control}
        />
      )}

      <Box>
        <Button
          variant="contained"
          color={uploadAvatarError ? "error" : "primary"}
          onClick={handleSubmit(onEditSubmit)}
          disabled={
            (!isDirty &&
              !selectedImg &&
              !isAvatarRemoved &&
              !registrationDocumentsToUpload &&
              !employerDocumentToUpload) ||
            isSubmitting
          }
        >
          {isSubmitting && <CircularProgress size={16} />}
          {isSubmitting && !uploadAvatarError
            ? t("ui.saving_2")
            : uploadAvatarError
              ? t("ui.try_again")
              : t("ui.save")}
        </Button>
      </Box>
    </>
  );
};

export default EditProfileForm;
