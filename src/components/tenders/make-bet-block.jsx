import { useTranslation } from "react-i18next";
import { moneySpacingFormat } from "../../shared/helpers/money-spacing";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useTendersStore } from "../../app/store/tenders/tender-store";
import Section from "./tender-section";
import PaidOutlinedIcon from "@mui/icons-material/PaidOutlined";
import { STATUS } from "../../shared/const/tenders";
import RenderStatus from "../../shared/ui/render-status";
import ConfirmModal from "../../shared/ui/confirm-modal";

const MakeBetBlock = ({ tender, setShowBetField }) => {
  const { t } = useTranslation();
  const [betToCancel, setBetToCancel] = useState(null);

  const getCustomerTenderDetails = useTendersStore(
    (state) => state.getCustomerTenderDetails,
  );
  const cancelBet = useTendersStore((state) => state.cancelBet);
  const isLoading = useTendersStore((state) => state.isLoading);

  const ownBets = (tender?.bets ?? [])
    .map((bet, index) => ({ ...bet, index: bet.index ?? index }))
    .filter((bet) => bet.is_own && bet.status !== STATUS.closed)
    .reverse();
  const isBetExist = ownBets.length > 0;

  const isTenderActive = tender?.status === STATUS.active;

  const handleShowBetField = () => {
    setShowBetField(true);
  };

  const handleCloseCancelModal = () => {
    setBetToCancel(null);
  };

  const handleCancelBet = async () => {
    if (!betToCancel) return;
    await cancelBet(tender.id, betToCancel.index);
    setBetToCancel(null);
    await getCustomerTenderDetails(tender.id);
  };

  if (isLoading)
    return (
      <Section title={t("ui.your_bid")} icon={<PaidOutlinedIcon color="primary" />}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <CircularProgress size={30} />
        </Box>
      </Section>
    );

  return (
    <Section title={t("ui.your_bid")} icon={<PaidOutlinedIcon color="primary" />}>
      {!isBetExist && (
        <>
          <Button
            disabled={!isTenderActive}
            variant="contained"
            color="primary"
            onClick={handleShowBetField}
          >{t("ui.place_bid")}</Button>
          {!isTenderActive && (
            <Alert
              severity="warning"
              sx={{
                fontSize: "0.8rem",
                my: 1,
              }}
            >{t("ui.inactive_auction_bidding_blocked")}</Alert>
          )}
        </>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: "10px",
        }}
      >
        {ownBets.map((bet) => {
          const canBeDeleted =
            bet.status !== STATUS.winning && isTenderActive;

          return (
            bet.is_own && (
              <Box key={bet.index}>
                {bet.status !== STATUS.closed && (
                  <Box sx={{ width: "100%" }}>
                    <Box
                      sx={{
                        mb: 1.5,
                        px: 1.5,
                        py: 1,
                        borderRadius: 1.5,
                        bgcolor: "action.hover",
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: "0.7rem",
                          color: "text.secondary",
                          mb: 0.25,
                        }}
                      >{t("ui.comment")}</Typography>

                      <Typography
                        sx={{
                          fontSize: "0.9rem",
                          fontWeight: 500,
                          wordBreak: "break-word",
                        }}
                      >
                        {bet.comment || "-"}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: {
                          xs: "1fr",
                          sm: "1fr 1fr",
                        },
                        gap: 1,
                      }}
                    >
                      <Box
                        sx={{
                          p: 1.5,
                          border: "1px solid",
                          borderColor: "divider",
                          borderRadius: 1.5,
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: "0.7rem",
                            color: "text.secondary",
                            mb: 0.5,
                          }}
                        >{t("ui.amount")}</Typography>

                        <Typography
                          sx={{
                            fontSize: "1.1rem",
                            fontWeight: 600,
                            color: "primary.main",
                          }}
                        >
                          {moneySpacingFormat(bet.amount)} {bet.currency}
                        </Typography>
                      </Box>

                      <Box
                        sx={{
                          p: 1.5,
                          border: "1px solid",
                          borderColor: "divider",
                          borderRadius: 1.5,
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: "0.7rem",
                            color: "text.secondary",
                            mb: 0.5,
                          }}
                        >{t("ui.status")}</Typography>

                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            minHeight: 26,
                          }}
                        >
                          <RenderStatus status={bet.status} />
                        </Box>
                      </Box>
                    </Box>

                    {canBeDeleted && (
                      <Button
                        fullWidth
                        variant="outlined"
                        color="error"
                        onClick={() => setBetToCancel(bet)}
                        sx={{
                          mt: 1.5,
                          borderRadius: 1.5,
                          fontSize: {
                            xs: "0.75rem",
                            sm: "0.85rem",
                          },
                          fontWeight: 500,
                          py: 0.8,
                        }}
                      >{t("ui.cancel_bid")}</Button>
                    )}

                  </Box>
                )}
              </Box>
            )
          );
        })}
      </Box>
      {betToCancel && (
        <ConfirmModal
          open
          title={t("ui.bid_cancellation")}
          description={
            <>
              <Typography>{t("ui.cancel_bid_confirmation")}</Typography>
              <Typography>{t("ui.bid_amount_value", { value1: moneySpacingFormat(betToCancel.amount), value2: betToCancel.currency })}</Typography>
            </>
          }
          onCancel={handleCloseCancelModal}
          onConfirm={handleCancelBet}
        />
      )}
    </Section>
  );
};

export default MakeBetBlock;
