import { Box, Chip, Typography } from "@mui/material";
import PrimaryButton from "../../shared/ui/button/primary-button";
import { useTranslation } from "react-i18next";
import { getAgreementsForAccount } from "../../shared/lib/agreements";

export function AgreementsLookupStatus({ isLoading, error, reload }) {
  const { t } = useTranslation();
  if (error)
    return (
      <Box role="status" sx={{ mt: 1 }}>
        <Typography variant="caption" color="error">
          {t("agreements.lookup_error")}
        </Typography>
        <PrimaryButton
          variant="text"
          size="small"
          onClick={reload}
          text={t("agreements.retry")}
        />
      </Box>
    );
  return isLoading ? (
    <Typography role="status" variant="caption">
      {t("agreements.loading_contracts")}
    </Typography>
  ) : null;
}

export default function ParticipantAgreements({ agreements = [], account }) {
  const { t } = useTranslation();
  const matching = getAgreementsForAccount(agreements, account);
  if (!matching.length) return null;
  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 0.5,
        mt: 0.75,
        minWidth: 0,
      }}
    >
      {matching.map((agreement) => (
        <Chip
          key={agreement.id}
          size="small"
          variant="outlined"
          color="success"
          label={`${t("agreements.confirmed_contract")}${agreement.name ? `: ${agreement.name}` : ""}`}
          title={agreement.name}
          sx={{
            maxWidth: "100%",
            height: "auto",
            "& .MuiChip-label": {
              whiteSpace: "normal",
              overflowWrap: "anywhere",
              py: 0.5,
            },
          }}
        />
      ))}
    </Box>
  );
}
