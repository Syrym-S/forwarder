import { useTranslation } from "react-i18next";
import { Box, Chip, Stack, Typography } from "@mui/material";
import RenderStatus, {
  RenderStatusContent,
} from "../../shared/ui/render-status";
import { useNavigate } from "react-router-dom";
import { moneySpacingFormat } from "../../shared/helpers/money-spacing";
import InfoItem from "../../shared/ui/info-item";
import ActionTooltip from "../../shared/ui/action-tooltip";

const FactoringCard = ({ factoring }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const factoringId = String(factoring?.id ?? "");

  const handleNavigateToDetailsPage = () => {
    navigate(`/factoring/${factoring?.id}`);
  };

  return (
    <Box
      onClick={handleNavigateToDetailsPage}
      tabIndex={0}
      sx={{
        p: { xs: 2, sm: 3 },
        minWidth: 0,
        maxWidth: "100%",
        border: "2px solid",
        borderColor: "divider",
        borderRadius: 4,
        backgroundColor: "background.paper",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
        transition: "0.2s ease",
        cursor: "pointer",
        "&:hover": {
          borderColor: "primary.light",
          boxShadow: "0 8px 24px rgba(33, 150, 243, 0.12)",
        },
      }}
    >
      <Stack spacing={1}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Box>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 0.75 }}
            >
              {t("ui.factoring")}
            </Typography>

            <Typography
              sx={{
                lineHeight: 1.3,
                fontSize: {
                  xs: "16px",
                  sm: "18px",
                },
                fontWeight: 500,
              }}
            ></Typography>
          </Box>

          <Stack
            direction="row"
            spacing={1}
            flexWrap="wrap"
            useFlexGap
            sx={{
              justifyContent: {
                xs: "flex-start",
                sm: "flex-end",
              },
            }}
          >
            <ActionTooltip title={factoringId} describeChild>
              <Chip
                label={`Index# ${factoringId.slice(0, 6) || "-"}`}
                tabIndex={0}
                color="primary"
                variant="outlined"
                sx={{
                  borderRadius: 999,
                  fontWeight: 600,
                  backgroundColor: "rgba(33, 150, 243, 0.04)",
                }}
              />
            </ActionTooltip>
            <RenderStatus status={factoring?.status} />
          </Stack>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(3, 1fr)",
            },
            gap: 1,
          }}
        >
          <InfoItem
            label={t("ui.factor_details_heading")}
            value={factoring?.factor?.company_name || "-"}
          />
          <InfoItem
            label={t("ui.factor_full_name")}
            value={factoring?.factor?.person_fio}
          />
          <InfoItem label={t("ui.factor_bin")} value={factoring?.factor?.company_bin} />
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: {
              xs: 1,
              sm: 3,
            },
          }}
        >
          <InfoItem
            label={t("ui.debt")}
            value={`${moneySpacingFormat(factoring?.deb_summ)} ${factoring?.deb_currency}`}
          />
          <InfoItem
            label={t("ui.debt_payment")}
            value={`${moneySpacingFormat(factoring?.cred_summ)} ${factoring?.currency}`}
          />
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: {
              xs: 1,
              sm: 2,
            },
          }}
        >
          <InfoItem
            label={t("ui.factor_percentage")}
            value={`${(factoring?.proc_factor * 100).toFixed(1)}%`}
          />
          <InfoItem
            label={t("ui.service_percentage")}
            value={`${(factoring?.proc_service * 100).toFixed(1)}%`}
          />
        </Box>
      </Stack>

      <Box sx={{ py: 1, display: "flex", gap: 4 }}>
        <RenderStatusContent
          label={t("ui.your_confirmation", {
            value1: factoring?.verified_forwarder
              ? t("ui.confirmed_2")
              : t("ui.not_confirmed"),
          })}
          color={factoring?.verified_customer ? "#51d861" : "#e9821b"}
        />
        <RenderStatusContent
          label={t("ui.factor_confirmation", {
            value1: factoring?.verified_factor
              ? t("ui.confirmed_2")
              : t("ui.not_confirmed"),
          })}
          color={factoring?.verified_customer ? "#51d861" : "#e9821b"}
        />
        <RenderStatusContent
          label={t("ui.customer_confirmation", {
            value1: factoring?.verified_customer
              ? t("ui.confirmed_2")
              : t("ui.not_confirmed"),
          })}
          color={factoring?.verified_customer ? "#51d861" : "#e9821b"}
        />
      </Box>
    </Box>
  );
};

export default FactoringCard;
