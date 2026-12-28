import { Box, Typography } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutlineOutlined";
import { useTranslation } from "react-i18next";

export default function LeadTrackingNotice({ noticeKey }) {
  const { t } = useTranslation();
  if (!noticeKey) return null;

  return (
    <Box
      role="status"
      sx={{
        position: "absolute",
        right: 12,
        bottom: 28,
        zIndex: 1000,
        display: "flex",
        direction: "ltr",
        alignItems: "center",
        gap: 0.75,
        maxWidth: "calc(100% - 24px)",
        px: 1.25,
        py: 0.75,
        bgcolor: "background.paper",
        color: "text.secondary",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        boxShadow: 1,
        pointerEvents: "none",
      }}
    >
      <Typography dir="auto" sx={{ fontSize: 12, lineHeight: 1.4 }}>
        {t(noticeKey)}
      </Typography>
      <ErrorOutlineIcon sx={{ color: "error.main", fontSize: 22, flexShrink: 0 }} />
    </Box>
  );
}
