import Dialog from "../../shared/ui/creation-dialog";
import appI18n from "../../i18n/index.js";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useCustomerStore } from "../../app/store/customers/customers-store";
import PhoneMaskInput from "../../shared/ui/input/phone-mask-input";
import PrimaryButton from "../../shared/ui/button/primary-button";
import TooltipIconButton from "../../shared/ui/tooltip-icon-button";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";

const ORGANIZATION_TYPES = [
  { get label() { return appI18n.t("ui.limited_liability_partnership"); }, value: "ТОО" },
  { get label() { return appI18n.t("ui.individual_entrepreneur_2"); }, value: "ИП" },
];

const defaultValues = {
  company_name: "",
  company_type: "",
  company_bin: "",
  company_bik: "",
  company_address: "",
  company_account: "",
  person_fio: "",
  person_phone: "",
  person_iin: "",
  email: "",
  person_document_issue_date: "",
  person_document_issued_by: "",
};

const OPTIONAL_FIELDS = new Set([
  "company_type",
  "company_bin",
  "company_address",
  "company_bik",
  "company_account",
  "person_document_issue_date",
  "person_document_issued_by",
]);

const sectionSx = {
  p: { xs: 1.5, sm: 2.5 },
  bgcolor: "background.paper",
  border: "1px solid",
  borderColor: "divider",
  borderRadius: 2.5,
};

const sectionTitleSx = {
  mb: 2,
  pb: 1,
  borderBottom: "1px solid",
  borderColor: "divider",
  fontSize: 15,
  fontWeight: 600,
  color: "font_color.heading",
};

const AddCustomerForm = ({ open, handleClose }) => {
  const { t } = useTranslation();
  const createCustomer = useCustomerStore((state) => state.createCustomer);
  const [requestError, setRequestError] = useState("");
  const requiredRules = {
    required: t("ui.field_required"),
    validate: (value) => Boolean(value?.trim()) || t("ui.field_required"),
  };

  const { control, handleSubmit, setError, formState: { isSubmitting } } = useForm({
    defaultValues,
  });
  const formValues = useWatch({ control });
  const hasCustomerData = Object.entries(formValues).some(([name, value]) =>
    typeof value === "string" && (
      name === "person_phone"
        ? value.replace(/\D/g, "").length > 1
        : value.trim().length > 0
    ),
  );

  const submitCustomerHandle = async (data) => {
    if (!hasCustomerData) return;

    setRequestError("");
    try {
      const payload = Object.fromEntries(Object.entries(data).filter(([name, value]) =>
        !OPTIONAL_FIELDS.has(name)
          || (value != null && (typeof value !== "string" || value.trim() !== "")),
      ));
      await createCustomer({
        ...payload,
        person_phone: data.person_phone.replace(/\D/g, ""),
      });

      handleClose();
    } catch (error) {
      const responseData = error.response?.data;
      const params = responseData?.data?.params ?? responseData?.params ?? responseData?.errors;
      const fieldErrors = Array.isArray(params)
        ? params.map((name) => [name, null])
        : Object.entries(params ?? {});
      let inlineErrorCount = 0;

      for (const [name, message] of fieldErrors) {
        const field = name === "iin" ? "person_iin" : name;
        if (field !== "company_bin" && field !== "person_iin") continue;

        setError(field, {
          type: "server",
          message: (Array.isArray(message) ? message.join(" ") : message)
            || t(field === "company_bin" ? "ui.bin_twelve_digits" : "ui.iin_twelve_digits"),
        });
        inlineErrorCount++;
      }

      if (inlineErrorCount && inlineErrorCount === fieldErrors.length) return;

      setRequestError(
        error.response?.data?.message || error.message || t("ui.request_failed"),
      );
    }
  };

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : handleClose}
      maxWidth="md"
      fullWidth
      aria-labelledby="customer-form-title"
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
            m: { xs: 1.5, sm: 4 },
            width: { xs: "calc(100% - 24px)", sm: "calc(100% - 64px)" },
            maxHeight: "calc(100% - 32px)",
            "& .MuiButton-root": { textTransform: "none", borderRadius: 2 },
            "& .MuiOutlinedInput-root": {
              borderRadius: 2,
              bgcolor: "background.paper",
            },
          },
        },
      }}
    >
      <DialogTitle component="div" sx={{ p: { xs: 2, sm: 3 }, display: "flex", alignItems: "center", gap: 1.5 }}>
        <Box sx={{ p: 1.25, display: "flex", borderRadius: 2, bgcolor: "background.main", color: "primary.main" }}>
          <BusinessOutlinedIcon />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography id="customer-form-title" component="h2" sx={{ fontSize: 20, fontWeight: 600, color: "font_color.heading" }}>{t("ui.customer_invitation")}</Typography>
          <Typography sx={{ mt: 0.5, fontSize: 13, color: "text.secondary" }}>{t("ui.fill_company_contact_details")}</Typography>
        </Box>
        <TooltipIconButton title={t("ui.close_form")} aria-label={t("ui.close_form")} onClick={handleClose} disabled={isSubmitting}>
          <CloseRoundedIcon />
        </TooltipIconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ p: { xs: 2, sm: 3 }, bgcolor: "background.default" }}>
        <Stack component="form" id="customer-form" noValidate onSubmit={handleSubmit(submitCustomerHandle)} spacing={2.5}>
          <Box
            sx={{
              ...sectionSx,
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
            }}
          >
            <Typography component="h3" sx={{ ...sectionTitleSx, gridColumn: "1 / -1", mb: 0 }}>{t("ui.company_information")}</Typography>

            <Controller
              name="company_name"
              control={control}
              rules={requiredRules}
              render={({ field: { ref, ...field }, fieldState }) => (
                <TextField
                  {...field}
                  inputRef={ref}
                  required
                  size="small"
                  fullWidth
                  label={t("ui.company_name")}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />

            <Controller
              name="company_type"
              control={control}
              render={({ field, fieldState }) => (
                <Autocomplete
                  options={ORGANIZATION_TYPES}
                  value={
                    ORGANIZATION_TYPES.find(
                      (option) => option.value === field.value,
                    ) || null
                  }
                  onChange={(_, value) => field.onChange(value?.value || "")}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      size="small"
                      label={t("ui.organization_type")}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              )}
            />
            <Controller
              name="company_bin"
              control={control}
              rules={{
                validate: (value) => !value?.trim() || /^\d{12}$/.test(value) || t("ui.bin_twelve_digits"),
              }}
              render={({ field: { ref, ...field }, fieldState }) => (
                <TextField
                  {...field}
                  inputRef={ref}
                  size="small"
                  fullWidth
                  label={t("ui.bin")}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />

            <Controller
              name="company_address"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  size="small"
                  fullWidth
                  label={t("ui.registered_address")}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />

            <Controller
              name="company_bik"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  size="small"
                  fullWidth
                  label={t("ui.bic")}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />

            <Controller
              name="company_account"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  size="small"
                  {...field}
                  fullWidth
                  label={t("ui.current_account_2")}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />

          </Box>

          <Box sx={sectionSx}>
            <Typography component="h3" sx={sectionTitleSx}>{t("ui.contact_person")}</Typography>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }}>
                <Controller
                  name="person_fio"
                  control={control}
                  rules={requiredRules}
                  render={({ field: { ref, ...field }, fieldState }) => (
                    <TextField
                      size="small"
                      {...field}
                      inputRef={ref}
                      required
                      fullWidth
                      label={t("ui.full_name")}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="person_phone"
                  control={control}
                  rules={{
                    required: t("ui.field_required"),
                    validate: (value) => value.replace(/\D/g, "").length > 1 || t("ui.field_required"),
                  }}
                  render={({ field: { ref, ...field }, fieldState }) => (
                    <TextField
                      {...field}
                      inputRef={ref}
                      required
                      fullWidth
                      size="small"
                      label={t("ui.phone")}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      slotProps={{
                        input: {
                          inputComponent: PhoneMaskInput,
                        },
                      }}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="email"
                  control={control}
                  rules={{
                    ...requiredRules,
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t("ui.invalid_email") },
                  }}
                  render={({ field: { ref, ...field }, fieldState }) => (
                    <TextField
                      {...field}
                      inputRef={ref}
                      required
                      type="email"
                      fullWidth
                      size="small"
                      label="Email"
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Controller
                  name="person_iin"
                  control={control}
                  rules={{
                    ...requiredRules,
                    pattern: { value: /^\d{12}$/, message: t("ui.iin_twelve_digits") },
                  }}
                  render={({ field: { ref, ...field }, fieldState }) => (
                    <TextField
                      {...field}
                      inputRef={ref}
                      required
                      fullWidth
                      size="small"
                      label={t("ui.iin")}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="person_document_issue_date"
                  control={control}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      fullWidth
                      size="small"
                      type="date"
                      label={t("ui.document_issue_date")}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      slotProps={{ inputLabel: { shrink: true } }}
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="person_document_issued_by"
                  control={control}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      fullWidth
                      size="small"
                      label={t("ui.document_issued_by")}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1 }}>
        <PrimaryButton variant="outlined" onClick={handleClose} text={t("ui.cancel")} disabled={isSubmitting} />

        <PrimaryButton
          type="submit"
          form="customer-form"
          isLoading={isSubmitting}
          disabled={isSubmitting || !hasCustomerData}
          text={isSubmitting ? t("ui.creating") : t("ui.create_invitation")}
        />
      </DialogActions>

      <Snackbar
        open={Boolean(requestError)}
        autoHideDuration={1000}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        onClose={(_, reason) => {
          if (reason !== "clickaway") setRequestError("");
        }}
      >
        <Alert severity="error" variant="filled" onClose={() => setRequestError("")}>
          {requestError}
        </Alert>
      </Snackbar>
    </Dialog>
  );
};

export default AddCustomerForm;
