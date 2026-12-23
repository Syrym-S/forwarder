import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Box, CircularProgress, FormControlLabel, Pagination, Stack, Switch, Typography } from "@mui/material";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import RootLayout from "../../components/layout/root-layout";
import AgreementDialog from "../../components/agreements/agreement-dialog";
import AgreementCard from "../../components/agreements/agreement-card";
import { useAgreements } from "../../shared/hooks/use-agreements";
import PrimaryButton from "../../shared/ui/button/primary-button";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { getAgreementRoles, isAgreementsEnabled } from "../../shared/lib/agreements";
import { parseApiDate } from "../../shared/helpers/api-date.js";

const PAGE_SIZE = 12;

export default function AgreementsPage() {
  const { id } = useParams();
  if (!isAgreementsEnabled(window.APP_DATA?.features)) {
    return <Navigate to="/" replace />;
  }
  if (id) {
    return <Navigate to={`/agreements?id=${encodeURIComponent(id)}`} replace />;
  }
  return <AgreementsContent />;
}

function AgreementsContent() {
  const { t } = useTranslation();
  const roles = getAgreementRoles(window.APP_DATA?.features);
  const canSwitchRoles = roles.length > 1;
  const [showDrivers, setShowDrivers] = useState(roles[0] === "driver");
  const role = canSwitchRoles ? (showDrivers ? "driver" : "customer") : roles[0];
  const { agreements, isLoading, error, reload } = useAgreements(role);
  const [searchParams, setSearchParams] = useSearchParams();
  const [isCreating, setIsCreating] = useState(false);
  const selectedId = searchParams.get("id");
  const dialog = selectedId ? { id: selectedId } : isCreating ? { create: true } : null;
  const setDialog = (nextDialog) => {
    setIsCreating(Boolean(nextDialog?.create));
    setSearchParams((params) => {
      const nextParams = new URLSearchParams(params);
      if (nextDialog?.id != null) nextParams.set("id", nextDialog.id);
      else nextParams.delete("id");
      return nextParams;
    }, { replace: !nextDialog });
  };
  const [page, setPage] = useState(1);
  const sorted = [...agreements].sort((a, b) =>
    (parseApiDate(b.created_at)?.valueOf() ?? -Infinity) -
    (parseApiDate(a.created_at)?.valueOf() ?? -Infinity),
  );
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  return (
    <RootLayout withoutDataCheck>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Box sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
          <Typography component="h1" fontSize={24} fontWeight={700} color="font_color.heading">{t("agreements.heading")}</Typography>
          <Typography color="text.secondary" fontSize={14}>{t("agreements.description")}</Typography>
        </Box>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ width: { xs: "100%", sm: "auto" } }}>
          <PrimaryButton variant="text" onClick={reload} isLoading={isLoading} sx={{ minHeight: 44 }} text={t("agreements.refresh")} />
          <PrimaryButton startIcon={<UploadFileOutlinedIcon />} onClick={() => setDialog({ create: true })} sx={{ minHeight: 44 }} text={t("agreements.upload")} />
        </Stack>
      </Box>
      {canSwitchRoles && <FormControlLabel
        control={<Switch checked={showDrivers} onChange={(_, checked) => { setShowDrivers(checked); setPage(1); }} />}
        label={t(showDrivers ? "ui.drivers" : "ui.customers")}
        sx={{ mb: 2 }}
      />}
      {error && <Alert severity="error" action={<PrimaryButton variant="text" size="small" onClick={reload} text={t("agreements.retry")} />} sx={{ mb: 2 }}>{t("agreements.list_error")}</Alert>}
      {isLoading && <Box role="status" sx={{ textAlign: "center", p: 3 }}><CircularProgress aria-label={t("agreements.loading_contracts")} /></Box>}
      {!isLoading && !error && !sorted.length && <Alert severity="info">{t("agreements.empty")}</Alert>}
      <Box sx={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 2, width: { xs: "100%", md: "70%" }, mx: "auto" }}>
        {sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE).map((agreement) => (
          <AgreementCard key={agreement.id} agreement={agreement} onOpen={(id) => setDialog({ id })} />
        ))}
      </Box>
      {totalPages > 1 && <Pagination page={currentPage} count={totalPages} onChange={(_, value) => setPage(value)} sx={{ mt: 3, mx: "auto", display: "flex", justifyContent: "center", width: { xs: "100%", md: "70%" } }} />}
      {dialog && <AgreementDialog key={dialog.id || "create"} id={dialog.id} onClose={() => setDialog(null)} onCreated={(id, createdRole) => { setShowDrivers(createdRole === "driver"); setPage(1); setDialog({ id }); }} />}
    </RootLayout>
  );
}
