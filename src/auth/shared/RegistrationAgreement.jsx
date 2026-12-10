import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Link,
  Typography,
} from "@mui/material";
import { useAuthTranslation } from "../i18n/useAuthTranslation";
import UserAgreementDocumentDialog from "../../shared/ui/user-agreement-document-dialog";

export default function RegistrationAgreement({ agreement, disabled = false }) {
  const { t } = useAuthTranslation();
  const [documentOpen, setDocumentOpen] = useState(false);

  return (
    <Box sx={{ mt: 2, minWidth: 0 }}>
      {agreement.loading && (
        <Typography variant="body2" role="status">
          {t("Загрузка пользовательского соглашения...")}
        </Typography>
      )}
      {agreement.loadFailed && (
        <Alert
          severity="error"
          action={
            <Button
              type="button"
              color="inherit"
              onClick={agreement.reload}
              sx={{ minHeight: 44, whiteSpace: "normal", textAlign: "start" }}
            >
              {t("Повторить попытку")}
            </Button>
          }
          sx={{
            flexWrap: "wrap",
            "& .MuiAlert-message": { flex: 1, minWidth: 0, overflowWrap: "anywhere" },
            "& .MuiAlert-action": {
              flexBasis: { xs: "100%", sm: "auto" },
              justifyContent: "flex-end",
              m: 0,
              p: 0,
            },
          }}
        >
          {t(agreement.notFound
            ? "Документ не найден"
            : "Не удалось загрузить пользовательское соглашение.")}
        </Alert>
      )}
      <FormControlLabel
        control={
          <Checkbox
            name="user_agreement"
            checked={agreement.checked}
            required
            disabled={disabled || agreement.loading || agreement.loadFailed || agreement.registered}
            onChange={(event) => agreement.setChecked(event.target.checked)}
            sx={{ minWidth: 44, minHeight: 44, flexShrink: 0 }}
          />
        }
        label={
          <Link
            component="button"
            type="button"
            aria-haspopup="dialog"
            onClick={(event) => {
              event.preventDefault();
              setDocumentOpen(true);
            }}
            sx={{
              display: "block",
              minHeight: 44,
              py: 1,
              font: "inherit",
              textAlign: "start",
              whiteSpace: "normal",
              overflowWrap: "anywhere",
            }}
          >
            {t("Я принимаю пользовательское соглашение")}
          </Link>
        }
        sx={{
          width: "100%",
          m: 0,
          alignItems: "flex-start",
          "& > div": {
            display: "flex",
            alignItems: "flex-start",
            flex: 1,
            minWidth: 0,
            gap: 0.25,
          },
          "& .MuiFormControlLabel-label": {
            flex: 1,
            minWidth: 0,
            fontSize: "0.875rem",
            lineHeight: 1.4,
          },
          "& .MuiFormControlLabel-asterisk": {
            flexShrink: 0,
            pt: 1,
            fontSize: "0.875rem",
            lineHeight: 1.4,
          },
        }}
      />
      <UserAgreementDocumentDialog
        open={documentOpen}
        onClose={() => setDocumentOpen(false)}
        labels={{
          title: t("Пользовательское соглашение"),
          back: t("Назад"),
          close: t("Закрыть"),
          openDocument: t("Открыть документ"),
        }}
      />
    </Box>
  );
}
