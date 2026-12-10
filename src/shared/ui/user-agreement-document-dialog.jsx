import { useId, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Typography, useMediaQuery } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import mockAgreementHtml from "../documents/mock-user-agreement.html?raw";

export default function UserAgreementDocumentDialog({ open, onClose, labels }) {
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const [documentExpanded, setDocumentExpanded] = useState(false);
  const isFullScreen = isMobile || documentExpanded;
  const dialogTitleId = useId();

  function handleClose() {
    setDocumentExpanded(false);
    onClose();
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby={dialogTitleId}
      fullWidth
      fullScreen={isFullScreen}
      maxWidth="md"
      slotProps={{
        paper: {
          sx: {
            height: isFullScreen ? "100dvh" : "auto",
            maxHeight: isFullScreen ? "100dvh" : "calc(100% - 64px)",
            overflow: "hidden",
            paddingInlineStart: "env(safe-area-inset-left, 0px)",
            paddingInlineEnd: "env(safe-area-inset-right, 0px)",
          },
        },
      }}
    >
      <DialogTitle
        component="div"
        sx={{
          flexShrink: 0,
          px: { xs: 2, sm: 3 },
          pt: isFullScreen ? "calc(8px + var(--safe-top, env(safe-area-inset-top, 0px)))" : 2,
          pb: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
          <Button
            type="button"
            startIcon={<ArrowBackIcon sx={(theme) => ({ transform: theme.direction === "rtl" ? "rotate(180deg)" : "none" })} />}
            onClick={handleClose}
            sx={{ minHeight: 44, textTransform: "none" }}
          >
            {labels.back}
          </Button>
          <IconButton
            type="button"
            aria-label={labels.close}
            onClick={handleClose}
            sx={{ minWidth: 44, minHeight: 44, flexShrink: 0 }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
        <Typography
          id={dialogTitleId}
          component="h2"
          sx={{ overflowWrap: "anywhere", fontSize: { xs: "1.125rem", sm: "1.25rem" }, fontWeight: 500 }}
        >
          {labels.title}
        </Typography>
      </DialogTitle>
      <DialogContent
        dividers
        sx={{
          p: 0,
          display: "flex",
          minHeight: 0,
          height: isFullScreen ? "auto" : "65vh",
          flex: isFullScreen ? "1 1 0" : "0 1 auto",
          overflow: "hidden",
        }}
      >
        <Box
          component="iframe"
          srcDoc={mockAgreementHtml}
          title={labels.title}
          sandbox=""
          sx={{ display: "block", width: "100%", height: "100%", minWidth: 0, border: 0 }}
        />
      </DialogContent>
      <DialogActions
        disableSpacing
        sx={{
          display: "grid",
          gridTemplateColumns: isFullScreen ? "minmax(0, 1fr)" : "auto auto",
          justifyContent: { sm: "end" },
          gap: 1,
          flexShrink: 0,
          px: { xs: 2, sm: 3 },
          pt: 1.5,
          pb: "calc(12px + var(--safe-bottom, env(safe-area-inset-bottom, 0px)))",
          "& .MuiButton-root": {
            minWidth: 0,
            minHeight: 44,
            whiteSpace: "normal",
            textTransform: "none",
            lineHeight: 1.4,
          },
        }}
      >
        {!isFullScreen && (
          <Button type="button" onClick={() => setDocumentExpanded(true)}>
            {labels.openDocument}
          </Button>
        )}
        <Button type="button" variant="contained" onClick={handleClose}>
          {labels.back}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
