import { useTranslation } from "react-i18next";
import { Stack, TextField, Typography } from "@mui/material";
import { Controller } from "react-hook-form";

const EditCompanyFileds = ({ control }) => {
  const { t } = useTranslation();
  return (
    <Stack spacing={2}>
      <Typography fontWeight={600}>{t("ui.company")}</Typography>

      <Controller
        control={control}
        name="company_name"
        render={({ field }) => (
          <TextField
            {...field}
            label={t("ui.company_name")}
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
        name="company_bin"
        render={({ field }) => (
          <TextField
            {...field}
            label={t("ui.company_bin")}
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
        name="company_address"
        render={({ field }) => (
          <TextField
            {...field}
            label={t("ui.registered_address")}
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

export default EditCompanyFileds;
