import { Box, Paper } from "@mui/material";

export default function AuthLayout({ children }) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        "@supports (min-height: 100dvh)": { minHeight: "100dvh" },
        boxSizing: "border-box",
        px: { xs: 2, sm: 3 },
        pt: "calc(16px + var(--safe-top, env(safe-area-inset-top, 0px)))",
        pb: "calc(16px + var(--safe-bottom, env(safe-area-inset-bottom, 0px)))",
        bgcolor: "#f3f4f6",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          boxSizing: "border-box",
          width: "100%",
          maxWidth: 380,
          minWidth: 0,
          my: { xs: 0, sm: 2 },
          p: { xs: 2, sm: 4 },
          borderRadius: 3,
          border: "1px solid #e5e7eb",
          bgcolor: "#fff",
        }}
      >
        {children}
      </Paper>
    </Box>
  );
}
