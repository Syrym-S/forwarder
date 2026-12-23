import { useTranslation } from "react-i18next";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import InfoItem from "../../shared/ui/info-item";

const SavedDataModal = ({ savedData, setSavedData }) => {
  const { t } = useTranslation();
  const handleClose = () => {
    setSavedData(null);
  };

  const handleCopy = async (url) => {
    const text = t("ui.login_credentials", { value1: savedData?.email, value2: savedData?.password, value3: url });

    await navigator.clipboard.writeText(text);
  };

  return (
    <Dialog open={true} maxWidth="sm" fullWidth>
      <DialogTitle>{t("ui.saved_details")}</DialogTitle>

      <DialogContent>
        <Stack spacing={2}>
          {/* Логин */}
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            gap={2}
            p={2}
            border="1px solid #e0e0e0"
            borderRadius={1}
          >
            <Box>
              <InfoItem label={t("ui.login")} value={savedData?.email} />
            </Box>
          </Box>

          {/* Пароль */}
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            gap={2}
            p={2}
            border="1px solid #e0e0e0"
            borderRadius={1}
          >
            <Box>
              <InfoItem label={t("ui.password")} value={savedData?.password} />
            </Box>
          </Box>

          {/* ?????? ??? ????? */}
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            gap={2}
            p={2}
            border="1px solid #e0e0e0"
            borderRadius={1}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <InfoItem
                label={t("ui.login_link")}
                value={
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      minWidth: 0,
                      justifyContent: "space-between",
                    }}
                  >
                    <Typography
                      noWrap
                      title={savedData.login_url}
                      sx={{
                        flex: 1,
                        minWidth: 0,
                      }}
                    >
                      {savedData.login_url}
                    </Typography>

                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => handleCopy(savedData.login_url)}
                      sx={{
                        flexShrink: 0,
                      }}
                    >{t("ui.copy")}</Button>
                  </Box>
                }
              />
            </Box>
          </Box>


        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>{t("ui.close")}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default SavedDataModal;
