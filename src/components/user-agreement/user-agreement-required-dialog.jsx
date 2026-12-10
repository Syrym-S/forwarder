import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Box, Button, Checkbox, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Stack, Typography } from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import { api } from "../../app/client.js";
import { useRegistrationAgreement } from "../../auth/shared/useRegistrationAgreement.js";
import UserAgreementDocumentDialog from "../../shared/ui/user-agreement-document-dialog.jsx";

export default function UserAgreementRequiredDialog({ onAccept, saving, saveError }) {
  const { t } = useTranslation();
  const agreement = useRegistrationAgreement("forwarder", api);
  const [documentOpen, setDocumentOpen] = useState(false);
  const titleId = useId();
  const descriptionId = useId();

  return (
    <>
      <Dialog
        open
        disableEscapeKeyDown
        fullWidth
        maxWidth="sm"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        slotProps={{ paper: { sx: { m: 2, width: "calc(100% - 32px)", borderRadius: 3 } } }}
      >
        <DialogTitle id={titleId} sx={{ p: { xs: 2, sm: 3 }, pb: 1, overflowWrap: "anywhere" }}>
          {t("userAgreement.title")}
        </DialogTitle>
        <DialogContent sx={{ px: { xs: 2, sm: 3 } }}>
          <Stack spacing={2}>
            <Typography id={descriptionId}>{t("userAgreement.requiredHint")}</Typography>
            <Button
              type="button"
              variant="outlined"
              startIcon={<DescriptionOutlinedIcon />}
              onClick={() => setDocumentOpen(true)}
              sx={{ minHeight: 44, textTransform: "none", whiteSpace: "normal" }}
            >
              {t("userAgreement.openDocument")}
            </Button>
            {agreement.loading && (
              <Box role="status" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <CircularProgress size={20} />
                <Typography variant="body2">{t("userAgreement.loading")}</Typography>
              </Box>
            )}
            {agreement.loadFailed && (
              <Alert severity="error">
                {t(agreement.notFound ? "userAgreement.notFound" : "userAgreement.loadFailed")}
                <Button type="button" onClick={agreement.reload} sx={{ display: "flex", minHeight: 44 }}>
                  {t("userAgreement.retry")}
                </Button>
              </Alert>
            )}
            <FormControlLabel
              control={
                <Checkbox
                  name="user_agreement"
                  required
                  checked={agreement.checked}
                  onChange={(event) => agreement.setChecked(event.target.checked)}
                  disabled={saving || agreement.loading || agreement.loadFailed}
                  sx={{ minWidth: 44, minHeight: 44 }}
                />
              }
              label={t("userAgreement.checkbox")}
              sx={{ m: 0, alignItems: "flex-start", "& .MuiFormControlLabel-label": { pt: 1, minWidth: 0, overflowWrap: "anywhere" } }}
            />
            {saveError && <Alert severity="error">{t("userAgreement.saveFailed")}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: { xs: 2, sm: 3 }, pt: 1, pb: "calc(16px + var(--safe-bottom, env(safe-area-inset-bottom, 0px)))" }}>
          <Button
            type="button"
            fullWidth
            variant="contained"
            disabled={saving || !agreement.canSubmit}
            onClick={() => onAccept(agreement.version.id)}
            startIcon={saving ? <CircularProgress size={18} color="inherit" /> : null}
            sx={{ minHeight: 44, textTransform: "none", whiteSpace: "normal" }}
          >
            {t(saving ? "userAgreement.saving" : "userAgreement.accept")}
          </Button>
        </DialogActions>
      </Dialog>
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
    </>
  );
}
