import { useCachedSearch } from "../../shared/hooks/use-cached-search.js";
import TextField from "../../shared/ui/input/search-history-text-field.jsx";
import Dialog from "../../shared/ui/creation-dialog";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import TooltipIconButton from "../../shared/ui/tooltip-icon-button";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useFactoringStore } from "../../app/store/factoring/factoring-store";
import { Controller, useForm } from "react-hook-form";
import RenderFactorOptions from "../../components/tenders/render-factor-options";
import FactorLineSettings from "../../components/factor-line/factor-line-settings";

const defaultValues = {
  factor_id: "",
  summ_max: "",
  period_days: "",
  currency: "",
};

const prepareData = (data, factorDetails) => {
  const result = {
    factor_id: data.factor_id,
  };

  if (factorDetails.is_sum_changeable) {
    result.summ_max = data.summ_max;
  }
  if (factorDetails.is_period_changeable) {
    result.period_days = data.period_days;
  }
  if (factorDetails.is_currency_changeable) {
    result.currency = data.currency;
  }

  return result;
};

const FactorLineForm = ({ open, setOpenForm, setSuccessModal }) => {
  const { t } = useTranslation();
  const [inputValueFactor, setInputValueFactor] = useCachedSearch("factor-line-factor-search");
  const [selectedFactor, setSelectedFactor] = useState(null);

  const factors = useFactoringStore((state) => state.factors);
  const factorDetails = useFactoringStore((state) => state.factorDetails);
  const getFactorDetails = useFactoringStore((state) => state.getFactorDetails);
  const isFactorsLoading = useFactoringStore((state) => state.isFactorsLoading);
  const isFactorDetailsLoading = useFactoringStore((state) => state.isFactorDetailsLoading);
  const getFactors = useFactoringStore((state) => state.getFactors);
  const error = useFactoringStore((state) => state.error);
  const createFactoringLine = useFactoringStore(
    (state) => state.createFactoringLine,
  );
  const isCreateLoading = useFactoringStore((state) => state.isCreateLoading);

  const { control, reset, handleSubmit } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues,
  });

  const onSubmit = async (data) => {
    if (!selectedFactor || !factorDetails || isFactorDetailsLoading || isCreateLoading) return;
    try {
      const preparedData = prepareData(data, factorDetails);

      const response = await createFactoringLine(preparedData);

      window.open(response.sign_url, "_blank");

      reset({
        factor_id: selectedFactor?.id ?? "",
        summ_max: factorDetails.sum_default ?? "",
        period_days: factorDetails.period_days ?? "",
        currency: factorDetails.currency ?? "",
      });
      setSuccessModal?.(true);
    } catch {
      // The store exposes the request error below the factor selector.
    }
  };

  const handleClose = () => {
    if (!isCreateLoading) setOpenForm(false);
  };

  useEffect(() => {
    if (!selectedFactor || !factorDetails) return;

    reset({
      factor_id: selectedFactor?.id ?? "",
      summ_max: factorDetails.sum_default ?? "",
      period_days: factorDetails.period_days ?? "",
      currency: factorDetails.currency ?? "",
    });
  }, [factorDetails, selectedFactor, reset]);

  useEffect(() => {
    if (selectedFactor) {
      getFactorDetails(selectedFactor.id).catch(() => {});
    }
  }, [selectedFactor, getFactorDetails]);

  useEffect(() => {
    getFactors().catch(() => {});
  }, [getFactors]);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {t("ui.create_request")}
        <TooltipIconButton
          title={t("ui.close_form")}
          onClick={handleClose}
          disabled={isCreateLoading}
        >
          <CloseRoundedIcon />
        </TooltipIconButton>
      </DialogTitle>
      <DialogContent>
        <Controller
          name="factor_id"
          control={control}
          render={({ field }) => (
            <Autocomplete
              id="factor-line-factor-search"
              value={selectedFactor}
              disabled={isCreateLoading}
              inputValue={inputValueFactor}
              loading={isFactorsLoading}
              options={factors || []}
              noOptionsText={<>{t("ui.enter_two_characters")}</>}
              onInputChange={(_, value) => {
                setInputValueFactor(value);
              }}
              filterOptions={(items) => items}
              onChange={(_, value) => {
                field.onChange(value?.id ?? "");
                setSelectedFactor(value);
                if (!value) reset(defaultValues);
              }}
              getOptionLabel={(option) =>
                t("ui.person_company_option", { value1: option?.person_fio, value2: option?.company_name })
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  searchId="factor-line-factor-search"
                  onHistorySelect={setInputValueFactor}
                  label={t("ui.factor")}
                  placeholder={t("ui.factor_selection")}
                  helperText={t("ui.bin_iin_search_hint")}
                />
              )}
              renderOption={({ key, ...props }, option) => {
                return (
                  <RenderFactorOptions
                    option={option}
                    key={key}
                    {...props}
                  />
                );
              }}
            />
          )}
        />

        {error && <Alert severity="error" sx={{ my: 2 }}>{typeof error === "string" ? error : t("dashboard.loading_error")}</Alert>}

        {selectedFactor && <FactorLineSettings />}

        <Box
          sx={{
            py: 2,
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: 2,
          }}
        >
          <Controller
            name="summ_max"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                disabled={!selectedFactor || isFactorDetailsLoading || isCreateLoading || !factorDetails?.is_sum_changeable}
                label={t("ui.maximum_amount")}
                type="number"
                fullWidth
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                slotProps={{
                  htmlInput: {
                    min: 0,
                  },
                }}
              />
            )}
          />

          <Controller
            name="period_days"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                disabled={!selectedFactor || isFactorDetailsLoading || isCreateLoading || !factorDetails?.is_period_changeable}
                label={t("ui.period")}
                type="number"
                fullWidth
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                slotProps={{
                  htmlInput: {
                    min: 1,
                  },
                }}
              />
            )}
          />

          <Controller
            name="currency"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                disabled={
                  !selectedFactor || isFactorDetailsLoading || isCreateLoading || !factorDetails?.is_currency_changeable
                }
                label={t("ui.currency")}
                fullWidth
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
        </Box>
        <Button
          disabled={!selectedFactor || !factorDetails || isFactorDetailsLoading || isCreateLoading}
          variant="outlined"
          color="primary"
          onClick={handleSubmit(onSubmit)}
          sx={{
            display: "flex",
            gap: 1,
          }}
        >
          {isCreateLoading && <CircularProgress size={13} />}
          {isCreateLoading ? t("ui.creating_2") : t("ui.create_request_2")}
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default FactorLineForm;
