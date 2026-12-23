import { useTranslation } from "react-i18next";
import { moneySpacingFormat } from "../../shared/helpers/money-spacing";
import { Alert, Box, Chip, Typography } from "@mui/material";
import { useState } from "react";
import { useTendersStore } from "../../app/store/tenders/tender-store";
import { STATUS } from "../../shared/const/tenders";

export const BetCard = ({ tender, bet }) => {
  const { t } = useTranslation();
  const acceptBet = useTendersStore((state) => state.acceptBet);
  const getTenderDetails = useTendersStore((state) => state.getTenderDetails);
  const isWinning = bet.status === "winning";
  const canSelectWinner = tender.status === STATUS.active;
  const isBlocked = bet.in_black_list === true;
  const [isAccepting, setIsAccepting] = useState(false);
  const [actionError, setActionError] = useState("");

  const handleAcceptBet = async () => {
    if (isBlocked || isAccepting) return;
    setIsAccepting(true);
    setActionError("");
    try {
      await acceptBet(tender.id, bet.index);
      await getTenderDetails(tender.id);
    } catch (error) {
      setActionError(error.response?.data?.message || error.message || t("agreements.action_error"));
    } finally {
      setIsAccepting(false);
    }
  };

  return (
    <Box
      sx={{
        p: 2,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        bgcolor: "background.default",
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1.5,
          mb: 1,
        }}
      >
        <Typography
          sx={{
            fontWeight: 600,
            fontSize: 20,
            color: "color.slate_2",
          }}
        >
          {moneySpacingFormat(bet.amount)} {bet.currency}
        </Typography>

        {isWinning ? (
          <Chip size="small" color="success" label={t("ui.winner")} />
        ) : canSelectWinner ? (
          <Chip
            size="small"
            color="primary"
            label={t("ui.select_as_winner")}
            disabled={isBlocked || isAccepting}
            onClick={handleAcceptBet}
            sx={{
              borderRadius: 2,
              boxShadow: "none",
              cursor: "pointer",
              transition: "0.1s",
              "&:hover": {
                transform: "translateY(-1px)",
              },
            }}
          />
        ) : null}
      </Box>
      <Typography
        variant="caption"
        sx={{
          color: "text.secondary",
        }}
        display="block"
      >{t("ui.person_iin", { value1: bet.person_fio, value2: bet.person_iin })}</Typography>
      {isBlocked && (
        <Typography variant="caption" color="error" display="block">{t("ui.blocked_driver_cannot_win")}</Typography>
      )}
      {actionError && <Alert severity="error" sx={{ mt: 1 }}>{actionError}</Alert>}
    </Box>
  );
};
