import CancelRounded from "@mui/icons-material/CancelRounded";
import CheckRounded from "@mui/icons-material/CheckRounded";
import { Box, Chip } from "@mui/material";
import { useTranslation } from "react-i18next";
import CustomSelect from "../../shared/ui/input/custom-select";
import { STATUS_OPTIONS } from "../../shared/const/leads";

const LeadStatusFilter = ({ selectedStatuses, onToggleStatus }) => {
  const { t } = useTranslation();
  const options = [
    { value: "", label: "active_leads.all_statuses" },
    ...STATUS_OPTIONS,
  ];

  return (
    <>
      <CustomSelect
        id="active-lead-status-desktop"
        label={t("active_leads.status")}
        value={selectedStatuses}
        fullWidth
        options={options.map((option) => ({
          value: option.value,
          label: (
            <Box component="span" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CheckRounded
                sx={{ fontSize: 18, color: "primary.main", opacity: (option.value ? selectedStatuses.includes(option.value) : !selectedStatuses.length) ? 1 : 0 }}
              />
              {t(option.label)}
            </Box>
          ),
        }))}
        onChange={(event) => {
          const values = typeof event.target.value === "string"
            ? event.target.value.split(",")
            : event.target.value;
          const added = values.find((value) => !selectedStatuses.includes(value));
          const removed = selectedStatuses.find((value) => !values.includes(value));
          onToggleStatus(added ?? removed ?? "");
        }}
        slotProps={{
          inputLabel: { shrink: true },
          select: {
            multiple: true,
            displayEmpty: true,
            renderValue: (values) => (
              <Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {values.length
                  ? STATUS_OPTIONS.filter((option) => values.includes(option.value))
                    .map((option) => t(option.label)).join(", ")
                  : t("active_leads.all_statuses")}
              </Box>
            ),
            MenuProps: {
              slotProps: { paper: { sx: { maxHeight: "min(430px, 70dvh)" } } },
            },
          },
        }}
        sx={{ display: { xs: "none", sm: "block" }, minWidth: 0, "& .MuiOutlinedInput-root": { minHeight: 44 } }}
      />

      <Box
        id="active-lead-status-mobile"
        role="group"
        aria-label={t("active_leads.status")}
        sx={{ display: { xs: "flex", sm: "none" }, gap: 0.75, minWidth: 0, overflowX: "auto", pb: 0.5 }}
      >
        {options.map((option) => {
          const selected = option.value
            ? selectedStatuses.includes(option.value)
            : !selectedStatuses.length;

          return (
            <Chip
              key={option.value}
              label={t(option.label)}
              color={selected ? "primary" : "default"}
              variant={selected ? "filled" : "outlined"}
              aria-pressed={selected}
              onClick={() => onToggleStatus(option.value)}
              onDelete={selected && option.value ? () => onToggleStatus(option.value) : undefined}
              deleteIcon={
                <CancelRounded titleAccess={t("active_leads.remove_status", { status: t(option.label) })} />
              }
              sx={{
                flexShrink: 0,
                minHeight: 36,
                height: "auto",
                borderRadius: 2,
                fontSize: 12,
                fontWeight: 600,
                "& .MuiChip-label": { px: 1.25, py: 0.75 },
                "& .MuiChip-deleteIcon": { width: 20, height: 20, mr: 0.75 },
              }}
            />
          );
        })}
      </Box>
    </>
  );
};

export default LeadStatusFilter;
