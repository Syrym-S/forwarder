import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Box, Button, Stack, Typography } from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import { getUserAgreementState } from "../../services/user-agreement.js";
import UserAgreementDocumentDialog from "../../shared/ui/user-agreement-document-dialog.jsx";

export default function UserAgreementCard({ agreement }) {
  const { t } = useTranslation();
  const [documentOpen, setDocumentOpen] = useState(false);
  const state = getUserAgreementState(agreement);

  if (!state.accepted) return null;

  return (
    <Box component="section" sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: 2, minWidth: 0 }}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" } }}>
        <DescriptionOutlinedIcon color="primary" />
        <Box sx={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>
          <Typography component="h2" fontWeight={600}>{t("userAgreement.title")}</Typography>
          {state.versionName && <Typography variant="body2" color="text.secondary">{state.versionName}</Typography>}
          <Typography variant="body2" color="success.main" sx={{ display: "flex", alignItems: "flex-start", gap: 0.5, mt: 0.5 }}>
            <CheckCircleOutlineIcon sx={{ fontSize: 18, flexShrink: 0 }} />
            {t("userAgreement.accepted")}
          </Typography>
        </Box>
        <Button
          type="button"
          variant="outlined"
          onClick={() => setDocumentOpen(true)}
          sx={{ minHeight: 44, textTransform: "none", whiteSpace: "normal", flexShrink: 0 }}
        >
          {t("userAgreement.openDocument")}
        </Button>
      </Stack>
      <UserAgreementDocumentDialog
        open={documentOpen}
        onClose={() => setDocumentOpen(false)}
        labels={{
          title: t("userAgreement.title"),
          back: t("userAgreement.back"),
          close: t("userAgreement.close"),
          openDocument: t("userAgreement.openDocument"),
        }}
      />
    </Box>
  );
}
