import {
  Alert,
  Box,
  CircularProgress,
  FormControlLabel,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { useProfileStore } from "../../app/store/profile/profile-store";

const categories = ["agreement", "lead", "factor"];

export default function MailSettings() {
  const { t } = useTranslation();
  const profile = useProfileStore((state) => state.profileData);
  const isProfileLoading = useProfileStore((state) => state.isProfileLoading);
  const isSaving = useProfileStore((state) => state.isMailSaving);
  const error = useProfileStore((state) => state.mailSaveError);
  const updateSettings = useProfileStore((state) => state.updateMailSettings);
  const enabled = profile?.mail_enabled === true;
  const selectedCategories = Array.isArray(profile?.mail_categories)
    ? profile.mail_categories
    : [];
  const disabled = !profile || isProfileLoading || isSaving;

  const toggleCategory = (category, checked) => {
    const mail_categories = categories.filter((value) =>
      value === category ? checked : selectedCategories.includes(value),
    );
    void updateSettings({ mail_categories });
  };

  return (
    <Box aria-busy={isSaving}>
      <Typography
        component="h2"
        id="settings-mail-title"
        sx={{ fontSize: 18, fontWeight: 600, color: "font_color.heading" }}
      >
        {t("settings.mail_title")}
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 1 }}>
        <FormControlLabel
          control={
            <Switch
              checked={enabled}
              onChange={(event) => {
                void updateSettings({ mail_enabled: event.target.checked });
              }}
              disabled={disabled}
              slotProps={{ input: { name: "mail_enabled" } }}
            />
          }
          label={t("settings.mail_enabled")}
          sx={{ m: 0 }}
        />
        {isSaving && (
          <CircularProgress size={16} aria-label={t("ui.saving")} />
        )}
      </Box>
      <Typography
        id="settings-mail-categories"
        variant="body2"
        color="text.secondary"
        sx={{ mt: 1, mb: 1 }}
      >
        {t("settings.mail_categories")}
      </Typography>
      <Stack role="group" aria-labelledby="settings-mail-categories">
        {categories.map((category) => (
          <FormControlLabel
            key={category}
            control={
              <Switch
                checked={selectedCategories.includes(category)}
                onChange={(event) => toggleCategory(category, event.target.checked)}
                disabled={disabled || !enabled}
                slotProps={{ input: { name: `mail_categories.${category}` } }}
              />
            }
            label={t(`settings.mail_category_${category}`)}
            sx={{ m: 0 }}
          />
        ))}
      </Stack>
      {error && (
        <Alert severity="error" sx={{ mt: 1 }}>
          {typeof error === "string" ? error : t("settings.mail_save_failed")}
        </Alert>
      )}
    </Box>
  );
}
