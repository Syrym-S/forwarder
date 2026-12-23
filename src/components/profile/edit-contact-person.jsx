import { useTranslation } from "react-i18next";
import { Stack, TextField, Typography } from "@mui/material";
import React from "react";
import { Controller } from "react-hook-form";
import { handlePhonePaste } from "../../shared/helpers/handle-phone-paste";

const EditContactPerson = ({ control }) => {
  const { t } = useTranslation();
  return (
    <Stack spacing={2}>
      <Typography fontWeight={600}>{t("ui.contact_person")}</Typography>

      <Controller
        control={control}
        name="person_fio"
        render={({ field }) => (
          <TextField
            {...field}
            label={t("ui.full_name")}
            // value={form.company_name}.
            // onChange={handleChange}
            // error={Boolean(errors.company_name)}
            // helperText={errors.company_name}
            fullWidth
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
              },
            }}
          />
        )}
      />

      <Controller
        control={control}
        name="person_phone"
        render={({ field }) => (
          <TextField
            {...field}
            label={t("ui.phone_2")}
            onPaste={(event) => handlePhonePaste(event, field.onChange)}
            // value={form.company_name}.
            // onChange={handleChange}
            // error={Boolean(errors.company_name)}
            // helperText={errors.company_name}
            fullWidth
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
              },
            }}
          />
        )}
      />

      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <TextField
            {...field}
            label="Email"
            // value={form.company_name}.
            // onChange={handleChange}
            // error={Boolean(errors.company_name)}
            // helperText={errors.company_name}
            fullWidth
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
              },
            }}
          />
        )}
      />

      <Controller
        control={control}
        name="person_iin"
        render={({ field }) => (
          <TextField
            {...field}
            label={t("ui.iin")}
            // value={form.company_name}.
            // onChange={handleChange}
            // error={Boolean(errors.company_name)}
            // helperText={errors.company_name}
            fullWidth
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
              },
            }}
          />
        )}
      />
    </Stack>
  );
};

export default EditContactPerson;
