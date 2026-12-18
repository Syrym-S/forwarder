import { Box, Chip } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { getAgreementStatus } from "../../shared/lib/agreements";

const colors = {
  active: "success",
  accepted: "success",
  signed: "success",
  awaiting_signature: "warning",
  pending: "warning",
  denied: "error",
  inactive: "default",
  withdrawn: "default",
};

export default function AgreementStatus({ agreement, participant }) {
  const { t } = useTranslation();
  const status = participant
    ? participant.withdrew_at
      ? "withdrawn"
      : participant.status ||
        (agreement?.is_signable ? "awaiting_signature" : "pending")
    : getAgreementStatus(agreement);
  return (
    <Chip
      size="small"
      icon={
        <Box
          component="span"
          sx={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            bgcolor: "currentColor",
            flexShrink: 0,
          }}
        />
      }
      label={t(`agreements.status_${status}`)}
      sx={(theme) => {
        const palette = theme.palette[colors[status]];
        const color = palette?.main || theme.palette.text.secondary;
        return {
          maxWidth: "100%",
          height: "auto",
          minHeight: 28,
          borderRadius: 1.5,
          bgcolor: alpha(color, 0.08),
          color: palette?.dark || color,
          border: "1px solid",
          borderColor: alpha(color, 0.14),
          fontSize: 12,
          fontWeight: 600,
          "& .MuiChip-icon": { ml: 1, mr: 0, color: "inherit" },
          "& .MuiChip-label": {
            px: 1,
            py: 0.5,
            whiteSpace: "normal",
            overflowWrap: "anywhere",
          },
        };
      }}
    />
  );
}
