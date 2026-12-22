import {
  Box,
  Card,
  CardActionArea,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import PeopleOutlineRoundedIcon from "@mui/icons-material/PeopleOutlineRounded";
import ScheduleRoundedIcon from "@mui/icons-material/ScheduleRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { useTranslation } from "react-i18next";
import { getAgreementTitle } from "../../shared/lib/agreements";
import AgreementStatus from "./agreement-status";
import PartyDetails from "./party-details";

export default function AgreementCard({ agreement, onOpen }) {
  const { t, i18n } = useTranslation();
  const title = getAgreementTitle(agreement, t, i18n.resolvedLanguage || i18n.language);
  const createdAt = agreement.created_at
    ? new Date(agreement.created_at)
    : null;
  const date =
    createdAt && !Number.isNaN(createdAt.getTime())
      ? createdAt.toLocaleString(i18n.resolvedLanguage)
      : "—";

  return (
    <Card
      variant="outlined"
      sx={(theme) => ({
        minWidth: 0,
        borderRadius: 3,
        borderColor: alpha(theme.palette.text.primary, 0.1),
        boxShadow: "0 2px 8px rgba(22, 36, 62, 0.035)",
        transition: "border-color 180ms ease, box-shadow 180ms ease",
        "&:hover, &:focus-within": {
          borderColor: alpha(theme.palette.primary.main, 0.4),
          boxShadow: "0 8px 24px rgba(22, 36, 62, 0.08)",
        },
      })}
    >
      <CardActionArea
        onClick={() => onOpen(agreement.id)}
        aria-label={`${title}${agreement.name ? `: ${agreement.name}` : ""}`}
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
          justifyContent: "flex-start",
          "&.Mui-focusVisible": {
            outline: "2px solid",
            outlineColor: "primary.main",
            outlineOffset: -3,
          },
        }}
      >
        <Stack spacing={2} sx={{ p: { xs: 2, sm: 2.5 }, pb: 2 }}>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: "flex-start" }}
          >
            <Stack
              sx={(theme) => ({
                width: 48,
                height: 56,
                flexShrink: 0,
                alignItems: "center",
                justifyContent: "center",
                gap: 0.25,
                borderRadius: 2,
                color: "primary.main",
                bgcolor: alpha(theme.palette.primary.main, 0.06),
                border: "1px solid",
                borderColor: alpha(theme.palette.primary.main, 0.1),
              })}
            >
              <DescriptionOutlinedIcon sx={{ fontSize: 24 }} />
              <Typography
                component="span"
                sx={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.08em" }}
              >
                PDF
              </Typography>
            </Stack>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                component="h2"
                sx={{
                  fontSize: 16,
                  fontWeight: 600,
                  lineHeight: 1.5,
                  color: "font_color.heading",
                  overflowWrap: "anywhere",
                }}
              >
                {title}
              </Typography>
              {agreement.name && (
                <Typography
                  variant="caption"
                  sx={{
                    display: "block",
                    mt: 0.5,
                    color: "text.secondary",
                    overflowWrap: "anywhere",
                  }}
                >
                  {agreement.name}
                </Typography>
              )}
              <Box sx={{ mt: 1 }}>
                <AgreementStatus agreement={agreement} />
              </Box>
            </Box>
          </Stack>
        </Stack>
        <Box
          sx={{
            mx: { xs: 2, sm: 2.5 },
            mb: 2.5,
            p: 1.5,
            borderRadius: 2.5,
            bgcolor: "background.default",
          }}
        >
          <Stack
            direction="row"
            spacing={0.75}
            sx={{ mb: 1.5, alignItems: "center", color: "text.secondary" }}
          >
            <PeopleOutlineRoundedIcon sx={{ fontSize: 18 }} />
            <Typography sx={{ fontSize: 12, fontWeight: 600, flex: 1 }}>
              {t("agreements.participants")}
            </Typography>
            <Box
              component="span"
              sx={{
                minWidth: 24,
                px: 0.75,
                py: 0.25,
                borderRadius: 1,
                bgcolor: "background.paper",
                textAlign: "center",
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {agreement.participants.length}
            </Box>
          </Stack>
          <Stack spacing={1.5} divider={<Divider />}>
            {agreement.participants.map((participant) => (
              <Box
                key={participant.id || participant.account_id}
                sx={{ minWidth: 0 }}
              >
                <Typography
                  component="div"
                  sx={{
                    mb: 0.75,
                    fontSize: 11,
                    fontWeight: 600,
                    color: participant.is_me
                      ? "primary.main"
                      : "text.secondary",
                  }}
                >
                  {participant.is_me
                    ? t("agreements.you")
                    : t(`agreements.role_${participant.role}`, {
                        defaultValue: t("agreements.participant"),
                      })}
                </Typography>
                <PartyDetails party={participant} interactive={false} />
              </Box>
            ))}
          </Stack>
        </Box>
        <Stack
          direction="row"
          spacing={1.25}
          sx={{
            mt: "auto",
            px: { xs: 2, sm: 2.5 },
            py: 1.5,
            borderTop: "1px solid",
            borderColor: "divider",
            alignItems: "center",
          }}
        >
          <ScheduleRoundedIcon
            sx={{ fontSize: 17, color: "text.secondary", flexShrink: 0 }}
          />
          <Box sx={{ minWidth: 0, flex: 1, overflowWrap: "anywhere" }}>
            <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
              {t("agreements.uploaded_at")}
            </Typography>
            <Typography
              component="time"
              dateTime={
                createdAt && !Number.isNaN(createdAt.getTime())
                  ? createdAt.toISOString()
                  : undefined
              }
              sx={{ fontSize: 12, fontWeight: 500, color: "text.primary" }}
            >
              {date}
            </Typography>
          </Box>
          <Box
            component="span"
            sx={{
              width: 32,
              height: 32,
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              borderRadius: "50%",
              bgcolor: "background.main",
              color: "primary.main",
            }}
          >
            <ArrowForwardRoundedIcon
              sx={(theme) => ({
                fontSize: 18,
                transform:
                  theme.direction === "rtl" ? "rotate(180deg)" : undefined,
              })}
            />
          </Box>
        </Stack>
      </CardActionArea>
    </Card>
  );
}
