import { useCachedSearch } from "../../../shared/hooks/use-cached-search.js";
import TextField from "../../../shared/ui/input/search-history-text-field.jsx";
import { useTranslation } from "react-i18next";
import CargoVolumeFields from "./cargo-volume-fields";
import CargoTnvedField from "./cargo-tnved-field";
import { Controller, useFieldArray, useWatch } from "react-hook-form";
import {
  Autocomplete,
  Box,
  Button,
  FormControlLabel,
  Switch,
} from "@mui/material";
import { useEffect } from "react";
import { useOptionsStore } from "../../../app/store/options";
import { StepSection } from "../step-section";
import { STATUS } from "../../../shared/const/tenders";
import FormControllerInput from "../../../shared/ui/input/form-controller-input";
import {
  hasCargoValue,
  isPositiveCargoNumber,
} from "../../../shared/lib/cargo-volume";
import { isInternationalLead } from "../../../shared/lib/international-route";

const getCargoTypeLabel = (option) => option?.translation || option?.name || "";

const CargoStep = ({ control, errors, leadStatus }) => {
  const { t } = useTranslation();

  const form = useWatch({ control });
  const isInternational = isInternationalLead(form);
  const tnvedOptions = useOptionsStore((state) => state.tnvedOptions);
  const getLTNVEDOptions = useOptionsStore((state) => state.getLTNVEDOptions);
  const isTNVEDLoading = useOptionsStore((state) => state.isTNVEDLoading);
  const tnvedError = useOptionsStore((state) => state.tnvedError);
  const sections = Array.isArray(tnvedOptions)
    ? tnvedOptions
    : (tnvedOptions?.results ??
      tnvedOptions?.items ??
      tnvedOptions?.data ??
      []);

  useEffect(() => {
    const state = useOptionsStore.getState();
    if (isInternational && !state.isTNVEDLoading) getLTNVEDOptions();
  }, [getLTNVEDOptions, isInternational]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: "cargos",
  });

  const cargos = useWatch({
    control,
    name: "cargos",
  });

  const lastCargo = cargos?.[cargos.length - 1];
  const canEditStatus =
    leadStatus === STATUS.new || leadStatus === STATUS.add_driver;
  const canAddCargo = lastCargo?.name?.trim();

  return (
    <StepSection title={t("lead_form.cargo_and_payment")}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        {fields.map((field, index) => (
          <Box
            key={field.id}
            sx={{
              p: { xs: 1.25, sm: 2 },
              minWidth: 0,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
            }}
          >
            <CargoStepFieldsContent
              key={field.id}
              index={index}
              control={control}
              errors={errors}
              remove={remove}
              cargo={field}
              isInternational={isInternational}
              tnvedSections={sections}
              isTNVEDLoading={isTNVEDLoading}
              tnvedError={tnvedError}
              getLTNVEDOptions={getLTNVEDOptions}
            />

            {fields.length !== 1 && (
              <Button
                color="error"
                variant="outlined"
                disabled={leadStatus ? !canEditStatus : false}
                onClick={() => remove(index)}
                sx={{
                  my: 2,
                }}
              >
                {t("lead_form.remove_cargo_item")}
              </Button>
            )}
          </Box>
        ))}

        <Button
          variant="outlined"
          disabled={leadStatus ? !canAddCargo : !canAddCargo && !canEditStatus}
          onClick={() =>
            append({
              cargo_type: null,
              name: "",
              tnved_code: "",
              comment: "",
              weight_kg: null,
              length_cm: null,
              width_cm: null,
              height_cm: null,
              cargo_demention: null,
            })
          }
          sx={{
            borderRadius: 2,
          }}
        >
          {t("lead_form.add_cargo")}
        </Button>
      </Box>
    </StepSection>
  );
};

export default CargoStep;

const CargoStepFieldsContent = ({
  index,
  control,
  cargo,
  isInternational,
  tnvedSections,
  isTNVEDLoading,
  tnvedError,
  getLTNVEDOptions,
}) => {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const searchCargoType = useOptionsStore((state) => state.searchCargoType);
  const cargoTypes = useOptionsStore((state) => state.cargoTypes);
  const getCargoTypes = useOptionsStore((state) => state.getCargoTypes);
  const isCargoTypesLoading = useOptionsStore(
    (state) => state.isCargoTypesLoading,
  );
  const currencies = useOptionsStore((state) => state.currencies);
  const getCurrencies = useOptionsStore((state) => state.getCurrencies);

  const [inputValue, setInputValue] = useCachedSearch(`lead-cargo-type-search-${index}`);

  useEffect(() => {
    const value = inputValue?.trim();

    const timer = setTimeout(() => {
      if (!value) {
        return;
      }

      searchCargoType({ q: value });
    }, 1000);

    return () => clearTimeout(timer);
  }, [inputValue, searchCargoType, language]);

  useEffect(() => {
    getCargoTypes();
  }, [getCargoTypes, language]);

  useEffect(() => {
    getCurrencies();
  }, [getCurrencies]);

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "minmax(0, 1fr)",
          sm: "repeat(2, minmax(0, 1fr))",
        },
        gap: 2,
      }}
    >
      <FormControllerInput
        name={`cargos.${index}.name`}
        control={control}
        rules={{
          required: t("lead_form.product_name_required"),
          validate: (value) =>
            !!value?.trim() || t("lead_form.enter_cargo_name"),
        }}
        required
        label={t("lead_form.cargo_name")}
        size="small"
        fullWidth
      />

      <Controller
        name={`cargos.${index}.type`}
        control={control}
        defaultValue={cargo?.type || ""}
        render={({ field, fieldState }) => (
          <Autocomplete
            id={`lead-cargo-type-search-${index}`}
            inputValue={inputValue}
            options={cargoTypes}
            loading={isCargoTypesLoading}
            loadingText={t("lead_form.loading")}
            value={cargoTypes.find((item) => item.name === field.value) || null}
            onChange={(_, value, reason) => {
              field.onChange(value?.name || "");
              setInputValue(getCargoTypeLabel(value));

              if (reason === "clear") {
                getCargoTypes();
              }
            }}
            onInputChange={(_, value) => {
              setInputValue(value);
            }}
            getOptionLabel={getCargoTypeLabel}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            renderInput={(params) => (
              <TextField
                {...params}
                searchId={`lead-cargo-type-search-${index}`}
                onHistorySelect={setInputValue}
                label={t("lead_form.cargo_type")}
                size="small"
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                }}
              />
            )}
          />
        )}
      />

      <Controller
        name={`cargos.${index}.weight_kg`}
        control={control}
        rules={{
          validate: (value) =>
            !hasCargoValue(value) ||
            isPositiveCargoNumber(value) ||
            t("lead_form.weight_must_be_positive"),
        }}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            value={field.value ?? ""}
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
            type="number"
            slotProps={{ htmlInput: { min: 0, step: "any" } }}
            label={t("lead_form.weight_kg")}
            onChange={(e) => {
              const value = e.target.value;

              field.onChange(value === "" ? null : Number(value));
            }}
            fullWidth
            size="small"
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
              },
            }}
          />
        )}
      />

      <CargoTnvedField
        disabled={!isInternational}
        control={control}
        index={index}
        sections={tnvedSections}
        loading={isTNVEDLoading}
        error={tnvedError}
        onRetry={() => getLTNVEDOptions()}
      />

      <CargoVolumeFields control={control} index={index} />

      <FormControllerInput
        name={`cargos.${index}.cargo_price`}
        control={control}
        rules={{
          validate: (value) =>
            !hasCargoValue(value) ||
            Number(value) >= 0 ||
            t("lead_form.price_cannot_be_negative"),
        }}
        type="number"
        slotProps={{ htmlInput: { min: 0, step: "any" } }}
        label={t("lead_form.price")}
        fullWidth
        size="small"
      />

      <Controller
        name={`cargos.${index}.currency`}
        control={control}
        defaultValue="KZT"
        render={({ field }) => (
          <Autocomplete
            options={currencies || []}
            value={
              currencies?.find((item) => item.code === field.value) ?? null
            }
            onChange={(_, newValue) => {
              field.onChange(newValue?.code ?? "");
            }}
            getOptionLabel={(option) => `${option.code}`}
            isOptionEqualToValue={(option, value) => option.code === value.code}
            renderInput={(params) => (
              <TextField
                {...params}
                label={t("ui.currency")}
                size="small"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                }}
              />
            )}
          />
        )}
      />

      <Controller
        name={`cargos.${index}.vat`}
        control={control}
        render={({ field }) => (
          <FormControlLabel
            disabled={isInternational}
            control={
              <Switch
                checked={field.value}
                onChange={(event) => field.onChange(event.target.checked)}
              />
            }
            label={t("lead_form.with_vat")}
          />
        )}
      />

      <Controller
        name={`cargos.${index}.description`}
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label={t("ui.comment")}
            fullWidth
            multiline
            minRows={3}
            size="small"
            sx={{
              gridColumn: {
                xs: "auto",
                sm: "1 / -1",
              },
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
              },
            }}
          />
        )}
      />
    </Box>
  );
};
