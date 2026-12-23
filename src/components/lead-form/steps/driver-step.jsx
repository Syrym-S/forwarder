import { useCachedSearch } from "../../../shared/hooks/use-cached-search.js";
import FormInput from "../../../shared/ui/input/form-input";
import { useTranslation } from "react-i18next";
import renderDriverOption from "../../../shared/ui/render-driver-option";
import { Controller, useWatch } from "react-hook-form";
import { Alert, Autocomplete, Box, Chip, Stack } from "@mui/material";
import { StepSection } from "../step-section";
import { InfoBadge } from "../info-badge";
import { useDriverStore } from "../../../app/store/drivers/driver-store";
import { useEffect } from "react";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import MobileStepEmptyState from "../mobile-step-empty-state";
import { useAgreements } from "../../../shared/hooks/use-agreements";
import ParticipantAgreements, {
  AgreementsLookupStatus,
} from "../../agreements/participant-agreements";

const DriverStep = ({ control, errors, setValue }) => {
  const { t } = useTranslation();
  const agreementCatalog = useAgreements("driver");
  const selectedDriver = useWatch({
    control,
    name: "driver",
  });

  const [inputValue, setInputValue] = useCachedSearch("lead-driver-search");

  const drivers = useDriverStore((state) => state.drivers);
  const getDrivers = useDriverStore((state) => state.getDrivers);
  const searchDriver = useDriverStore((state) => state.searchDriver);
  const isLoading = useDriverStore((state) => state.isLoading);

  useEffect(() => {
    const value = inputValue.trim();

    const timer = setTimeout(() => {
      if (!value) {
        getDrivers();
        return;
      }

      searchDriver({ q: value });
    }, 1000);

    return () => clearTimeout(timer);
  }, [inputValue, getDrivers, searchDriver]);

  return (
    <StepSection
      title={t("lead_form.driver_selection")}
      description={t("lead_form.select_driver_description")}
    >
      <Controller
        name="driver"
        control={control}
        render={({ field }) => (
          <Stack spacing={2}>
            <Autocomplete
              id="lead-driver-search"
              inputValue={inputValue}
              options={drivers}
              getOptionLabel={(option) => option?.person_fio || option?.fio || t("ui.unnamed")}
              getOptionDisabled={(option) => option.in_black_list === true}
              filterOptions={(options) => options}
              value={field.value ?? null}
              loading={isLoading}
              isOptionEqualToValue={(option, value) => option?.id === value?.id}
              renderValue={(value) => {
                if (!value) return null;

                return (
                  (selectedDriver?.person_fio || selectedDriver?.fio) && (
                    <Chip
                      variant="filled"
                      color={value.in_black_list === true ? "error" : "primary"}
                      label={value.person_fio || value.fio}
                      title={value.person_fio || value.fio}
                      sx={{
                        "& .MuiChip-label": {
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          py: 0.5,
                        },
                      }}
                    />
                  )
                );
              }}
              onInputChange={(_, newInputValue, reason) => {
                if (reason === "input") {
                  setInputValue(newInputValue);
                }

                if (reason === "clear") {
                  setInputValue("");
                }
              }}
              onChange={(_, value) => {
                if (value?.in_black_list === true) return;

                field.onChange(value);

                setInputValue("");

                setValue("driver", value, {
                  shouldDirty: true,
                  shouldTouch: true,
                  shouldValidate: true,
                });
              }}
              renderOption={(props, option) =>
                renderDriverOption(
                  props,
                  option,
                  undefined,
                  agreementCatalog.agreements,
                )
              }
              renderInput={(params) => (
                <FormInput
                  {...params}
                  searchId="lead-driver-search"
                  onHistorySelect={setInputValue}
                  placeholder={field.value ? undefined : t("ui.select_driver")}
                  error={Boolean(errors.driver)}
                  helperText={errors.driver?.message}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                    },
                  }}
                />
              )}
            />

            <AgreementsLookupStatus {...agreementCatalog} />
            {selectedDriver && (
              <ParticipantAgreements
                agreements={agreementCatalog.agreements}
                account={selectedDriver}
              />
            )}

            {selectedDriver?.in_black_list === true && (
              <Alert severity="error">{t("ui.driver_blocked")}</Alert>
            )}

            {!selectedDriver && (
              <MobileStepEmptyState
                icon={<LocalShippingOutlinedIcon />}
                title={t("lead_form.mobile_add_driver")}
                description={t("lead_form.select_driver_description")}
                detail={t("lead_form.mobile_driver_details_hint")}
              />
            )}

            {selectedDriver && (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, 1fr)",
                  },
                  gap: 1.5,
                }}
              >
                <InfoBadge
                  label={t("lead_form.driver_full_name")}
                  value={selectedDriver.fio}
                />

                <InfoBadge
                  label={t("ui.phone_2")}
                  value={selectedDriver.phone || t("ui.not_specified")}
                />

                <InfoBadge
                  label="Email"
                  value={selectedDriver.email || t("ui.not_specified")}
                />
                <InfoBadge
                  label={t("ui.iin")}
                  value={selectedDriver.iin || t("ui.not_specified")}
                />
                <InfoBadge
                  label={t("ui.vehicle_number")}
                  value={selectedDriver.vehicle_number || t("ui.not_specified")}
                />
              </Box>
            )}
          </Stack>
        )}
      />
    </StepSection>
  );
};

export default DriverStep;
