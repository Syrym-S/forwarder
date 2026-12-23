import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Autocomplete,
  Box,
  Chip,
  CircularProgress,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Paper,
  Stack,
  Switch,
  Typography,
  useMediaQuery,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { alpha } from "@mui/material/styles";
import Dialog from "../../shared/ui/creation-dialog";
import PrimaryButton from "../../shared/ui/button/primary-button";
import FormInput from "../../shared/ui/input/form-input";
import CustomSelect from "../../shared/ui/input/custom-select";
import TooltipIconButton from "../../shared/ui/tooltip-icon-button";
import { useProfileStore } from "../../app/store/profile/profile-store";
import { useAgreementsStore } from "../../app/store/agreements/agreements-store";
import {
  actOnAgreementApi,
  createAgreementApi,
  getAgreementApi,
  getAgreementCounterpartiesApi,
  getAgreementFileApi,
  updateAgreementApi,
} from "../../app/store/agreements/api";
import {
  getAgreementTitle,
  getAgreementRoles,
  getAgreementPermissions,
  getAgreementCloseMode,
  getAgreementPartyDetails,
  getAgreementSignUrl,
  normalizeAgreement,
  validateAgreementFile,
} from "../../shared/lib/agreements";
import AgreementStatus from "./agreement-status";
import PartyDetails from "./party-details";

function DateValue({ value }) {
  const { i18n } = useTranslation();
  const date = new Date(value);
  return value && !Number.isNaN(date.getTime())
    ? date.toLocaleString(i18n.resolvedLanguage)
    : "—";
}

export default function AgreementDialog({ id, onClose, onCreated }) {
  const { t, i18n } = useTranslation();
  const isCreate = !id;
  const roles = getAgreementRoles(window.APP_DATA?.features);
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const profile = useProfileStore((state) => state.profileData);
  const upsert = useAgreementsStore((state) => state.upsert);
  const [agreement, setAgreement] = useState(null);
  const [detailsError, setDetailsError] = useState("");
  const [detailsAttempt, setDetailsAttempt] = useState(0);
  const [detailsLoading, setDetailsLoading] = useState(Boolean(id));
  const [isSignable, setIsSignable] = useState(false);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [fileError, setFileError] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const fileSelection = useRef(0);
  const [document, setDocument] = useState({
    url: "",
    loading: Boolean(id),
    error: false,
  });
  const [fileVersion, setFileVersion] = useState(0);
  const [role, setRole] = useState(roles.length === 1 ? roles[0] : "");
  const [selectedParties, setSelectedParties] = useState([]);
  const [query, setQuery] = useState("");
  const [parties, setParties] = useState([]);
  const [partiesLoading, setPartiesLoading] = useState(false);
  const [partiesError, setPartiesError] = useState(false);
  const [partiesAttempt, setPartiesAttempt] = useState(0);
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmLeave, setConfirmLeave] = useState(false);
  const permissions =
    agreement && !detailsError && !detailsLoading
      ? getAgreementPermissions(agreement)
      : {};
  const closeMode = getAgreementCloseMode(agreement);
  const signUrl = getAgreementSignUrl(agreement);
  const isDriverAgreement = role === "driver";
  const tooManyParties = (isDriverAgreement || isSignable) && selectedParties.length > 1;
  const oneCounterpartyMessage = t(isDriverAgreement ? "agreements.driver_one_counterparty" : "agreements.signature_one_counterparty");

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    async function loadDetails() {
      setDetailsLoading(true);
      return getAgreementApi(id, controller.signal);
    }
    loadDetails()
      .then((data) => {
        if (controller.signal.aborted) return;
        setAgreement(normalizeAgreement(data));
        setDetailsError("");
        upsert(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setDetailsError(
            error.response?.data?.message || t("agreements.details_error"),
          );
          setDocument({ url: "", loading: false, error: true });
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setDetailsLoading(false);
      });
    return () => controller.abort();
  }, [id, detailsAttempt, upsert, t]);

  useEffect(() => {
    if (!id || !agreement?.is_signable || busy || isEditing) return;
    let timer;
    const refresh = () => {
      if (window.document.visibilityState === "hidden") return;
      clearTimeout(timer);
      timer = setTimeout(() => setDetailsAttempt((value) => value + 1), 150);
    };
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
    window.document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
      window.document.removeEventListener("visibilitychange", refresh);
    };
  }, [id, agreement?.is_signable, busy, isEditing]);

  useEffect(() => {
    // Synchronize signatures before requesting the latest signed PDF.
    if (!file && (!id || !agreement)) return;
    const controller = new AbortController();
    let url;
    async function loadDocument() {
      setDocument({ url: "", loading: true, error: false });
      try {
        const blob = file || (await getAgreementFileApi(id, controller.signal));
        if (controller.signal.aborted) return;
        url = URL.createObjectURL(blob);
        setDocument({ url, loading: false, error: false });
      } catch {
        if (!controller.signal.aborted)
          setDocument({ url: "", loading: false, error: true });
      }
    }
    loadDocument();
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, agreement, file, fileVersion]);

  useEffect(() => {
    if (!isCreate || !role) return;
    const controller = new AbortController();
    const timer = setTimeout(
      async () => {
        setPartiesLoading(true);
        setPartiesError(false);
        try {
          const results = await getAgreementCounterpartiesApi(
            role,
            query.trim(),
            controller.signal,
          );
          if (!controller.signal.aborted) setParties(results);
        } catch {
          if (!controller.signal.aborted) setPartiesError(true);
        } finally {
          if (!controller.signal.aborted) setPartiesLoading(false);
        }
      },
      query ? 400 : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [isCreate, role, query, partiesAttempt]);

  const changeRole = (event) => {
    setRole(event.target.value);
    setSelectedParties([]);
    setParties([]);
    setQuery("");
    setPartiesLoading(true);
    setPartiesError(false);
    setActionError("");
  };

  const selectFile = async (event) => {
    const nextFile = event.target.files?.[0];
    event.target.value = "";
    if (!nextFile) return;
    const selection = ++fileSelection.current;
    setIsValidating(true);
    setFileError("");
    try {
      const error = await validateAgreementFile(nextFile);
      if (selection !== fileSelection.current) return;
      if (error) {
        setFileError(t(`agreements.${error}`));
        return;
      }
      setDocument({ url: "", loading: true, error: false });
      setFile(nextFile);
      setNotice("");
      setActionError("");
    } catch {
      if (selection === fileSelection.current)
        setFileError(t("agreements.file_read_error"));
    } finally {
      if (selection === fileSelection.current) setIsValidating(false);
    }
  };

  const submit = async (action) => {
    if (busy || isValidating || detailsLoading) return;
    if (["accept", "deny"].includes(action) && !permissions.canRespond) return;
    if (action === "leave" && !permissions.canLeave) return;
    if (isCreate && !role) {
      setActionError(t("agreements.choose_role"));
      return;
    }
    if (isCreate && tooManyParties) {
      setActionError(oneCounterpartyMessage);
      return;
    }
    if (
      action === "update" &&
      (!permissions.canEdit ||
        !isEditing ||
        (!file && !agreement.is_signable) ||
        fileError)
    ) {
      setActionError(
        t(!file ? "agreements.file_required" : "agreements.action_error"),
      );
      return;
    }
    if (isCreate && (!file || !selectedParties.length)) {
      setActionError(
        t(
          !file
            ? "agreements.file_required"
            : "agreements.participants_required",
        ),
      );
      return;
    }
    setBusy(action);
    setActionError("");
    setNotice("");
    try {
      const data = isCreate
        ? await createAgreementApi(file, selectedParties, role, isSignable, title)
        : action === "update"
          ? await updateAgreementApi(id, file)
          : await actOnAgreementApi(id, action);
      const updated = normalizeAgreement(data);
      upsert(updated);
      setConfirmLeave(false);
      if (isCreate) {
        onCreated(updated.id, role);
        return;
      }
      setAgreement(updated);
      setNotice(
        t(
          action === "leave" && closeMode === "cancel"
            ? "agreements.success_cancel"
            : action === "update" && updated.is_signable
              ? "agreements.signature_success_update"
              : `agreements.success_${action}`,
        ),
      );
      if (action === "update") {
        setIsEditing(false);
        setFile(null);
        setFileError("");
        setDocument({ url: "", loading: true, error: false });
        setFileVersion((value) => value + 1);
        // Resending resets signatures; the detail endpoint supplies a fresh sign URL.
        if (updated.is_signable) setDetailsAttempt((value) => value + 1);
      }
    } catch (error) {
      setActionError(
        error.response?.data?.message || t("agreements.action_error"),
      );
    } finally {
      setBusy("");
    }
  };

  const startEditing = () => {
    if (busy || !permissions.canEdit) return;
    setIsEditing(true);
    setConfirmLeave(false);
    setFileError("");
    setActionError("");
    setNotice("");
  };

  const cancelEditing = () => {
    if (busy) return;
    fileSelection.current += 1;
    setIsValidating(false);
    setIsEditing(false);
    setFile(null);
    setFileError("");
    setActionError("");
    if (file) {
      setDocument({ url: "", loading: true, error: false });
      setFileVersion((value) => value + 1);
    }
  };

  const close = () => {
    if (!busy) onClose();
  };
  const ownParty = {
    ...profile,
    name: profile?.company_name || profile?.person_fio,
    fio: profile?.person_fio,
    iin: profile?.person_iin,
    phone: profile?.person_phone,
    is_me: true,
  };

  const filePicker = (
    <Stack spacing={1}>
      <PrimaryButton
        component="label"
        variant="outlined"
        startIcon={<UploadFileOutlinedIcon />}
        disabled={Boolean(busy)}
        isLoading={isValidating}
        text={
          <>
            {isValidating
              ? t("agreements.validating_file")
              : t("agreements.choose_file")}
            <input
              hidden
              type="file"
              accept="application/pdf,.pdf"
              onChange={selectFile}
              disabled={Boolean(busy) || isValidating}
            />
          </>
        }
      />
      <Typography variant="caption" color="text.secondary">
        {t("agreements.file_hint")}
      </Typography>
      {file && (
        <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
          {file.name} · {(file.size / 1024 / 1024).toFixed(2)}{" "}
          {t("agreements.mb")}
        </Typography>
      )}
      {fileError && <Alert severity="error">{fileError}</Alert>}
    </Stack>
  );

  return (
    <Dialog
      open
      fullWidth
      fullScreen={isMobile}
      maxWidth="xl"
      onClose={close}
      aria-labelledby="agreement-dialog-title"
      slotProps={{
        paper: {
          sx: {
            height: { xs: "100dvh", sm: "90dvh" },
            maxHeight: { xs: "100dvh", sm: "94dvh" },
            m: { xs: 0, sm: 3 },
            width: { xs: "100%", sm: "calc(100% - 48px)" },
            borderRadius: { xs: 0, sm: 3 },
          },
        },
      }}
    >
      <DialogTitle
        id="agreement-dialog-title"
        component="div"
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "24px minmax(0, 1fr) 44px",
            sm: "24px minmax(0, 1fr) auto 44px",
          },
          gap: 1,
          alignItems: "flex-start",
          borderBottom: "1px solid",
          borderColor: "divider",
          p: { xs: 1.5, sm: 2 },
          pt: { xs: "max(12px, env(safe-area-inset-top, 0px))", sm: 2 },
        }}
      >
        <DescriptionOutlinedIcon color="primary" />
        <Box sx={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>
          <Typography
            component="h2"
            sx={{ fontSize: { xs: 18, sm: 20 } }}
            fontWeight={700}
          >
            {isCreate
              ? t("agreements.new_title")
              : getAgreementTitle(agreement, t, i18n.resolvedLanguage || i18n.language)}
          </Typography>
          {isCreate && role && <Chip size="small" variant="outlined" label={t(`agreements.role_${role}`)} sx={{ mt: 0.5 }} />}
          {agreement && (
            <Typography
              variant="caption"
              sx={{ display: "block", overflowWrap: "anywhere" }}
            >
              {agreement.name}
            </Typography>
          )}
          {agreement && (
            <Box sx={{ mt: 0.5 }}>
              <AgreementStatus agreement={agreement} />
            </Box>
          )}
        </Box>
        {isCreate ? (
          <PrimaryButton
            startIcon={<UploadFileOutlinedIcon />}
            isLoading={busy === "create"}
            sx={{
              gridColumn: { xs: "1 / -1", sm: 3 },
              gridRow: { xs: 2, sm: 1 },
              minHeight: 44,
              minWidth: 0,
            }}
            disabled={
              Boolean(busy) ||
              isValidating ||
              !role ||
              !file ||
              !selectedParties.length ||
              tooManyParties ||
              Boolean(fileError)
            }
            onClick={() => submit("create")}
            text={t("agreements.upload")}
          />
        ) : (
          <PrimaryButton
            component="a"
            href={document.url || undefined}
            download={agreement?.name || "agreement.pdf"}
            sx={{
              gridColumn: { xs: "1 / -1", sm: 3 },
              gridRow: { xs: 2, sm: 1 },
              minHeight: 44,
              minWidth: 0,
            }}
            variant="outlined"
            startIcon={<DownloadOutlinedIcon />}
            disabled={!document.url || Boolean(file)}
            text={t("agreements.download")}
          />
        )}
        <TooltipIconButton
          title={t("ui.close")}
          disabled={Boolean(busy)}
          onClick={close}
          sx={{
            gridColumn: { xs: 3, sm: 4 },
            gridRow: 1,
            width: 44,
            height: 44,
            mt: -0.5,
          }}
        >
          <CloseRoundedIcon />
        </TooltipIconButton>
      </DialogTitle>
      <DialogContent
        sx={{
          p: "0 !important",
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
          overflow: "hidden",
          "& > .MuiAlert-root": { flexShrink: 0 },
        }}
      >
        {actionError && (
          <Alert severity="error" sx={{ m: 1 }}>
            {actionError}
          </Alert>
        )}
        {notice && (
          <Alert severity="success" sx={{ m: 1 }}>
            {notice}
          </Alert>
        )}
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            display: { xs: "block", md: "grid" },
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              md: "380px minmax(0, 1fr)",
              lg: "440px minmax(0, 1fr)",
            },
            overflow: { xs: "auto", md: "hidden" },
          }}
        >
          <Stack
            component="aside"
            spacing={2.5}
            sx={{
              p: { xs: 1.5, sm: 2.5 },
              minWidth: 0,
              minHeight: 0,
              bgcolor: "background.default",
              overflowY: { xs: "visible", md: "auto" },
              borderBottom: { xs: "1px solid", md: 0 },
              borderRight: { md: "1px solid" },
              borderColor: "divider",
              "& > *": { flexShrink: 0 },
            }}
          >
            {isCreate && (
              <FormInput
                id="agreement-title"
                name="title"
                fullWidth
                size="small"
                label={t("ui.document_name")}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                disabled={Boolean(busy)}
                sx={{
                  "& .MuiInputBase-input": {
                    fontSize: { xs: 16, sm: "inherit" },
                  },
                }}
              />
            )}
            <Typography component="h3" fontSize={16} fontWeight={600}>
              {t("agreements.participants")}
            </Typography>
            {isCreate ? (
              <>
                {roles.length > 1 && <CustomSelect
                  id="agreement-counterparty-role"
                  fullWidth
                  required
                  disabled={Boolean(busy)}
                  label={t("agreements.counterparty_role")}
                  value={role}
                  onChange={changeRole}
                  options={roles.map((role) => ({ value: role, label: t(`agreements.role_${role}`) }))}
                />}
                <Paper
                  variant="outlined"
                  sx={(theme) => ({
                    borderRadius: 3,
                    overflow: "hidden",
                    borderColor: alpha(theme.palette.primary.main, 0.18),
                    boxShadow: "0 2px 8px rgba(22, 36, 62, 0.04)",
                  })}
                >
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                      alignItems: "center",
                      px: 2,
                      py: 1.25,
                      bgcolor: "background.main",
                      borderBottom: "1px solid",
                      borderColor: "divider",
                      color: "primary.main",
                    }}
                  >
                    <AccountCircleOutlinedIcon fontSize="small" />
                    <Typography fontSize={13} fontWeight={600}>
                      {t("agreements.you_owner")}
                    </Typography>
                  </Stack>
                  <Box sx={{ p: { xs: 1.5, sm: 2 } }}>
                    <PartyDetails party={ownParty} detailed />
                  </Box>
                </Paper>
                <Autocomplete
                  key={role || "no-role"}
                  size="small"
                  multiple={!isDriverAgreement}
                  options={parties}
                  value={isDriverAgreement ? selectedParties[0] ?? null : selectedParties}
                  loading={partiesLoading}
                  filterSelectedOptions
                  getOptionDisabled={(option) =>
                    !isDriverAgreement && isSignable &&
                    selectedParties.length >= 1 &&
                    !selectedParties.some(
                      (party) => String(party.id) === String(option.id),
                    )
                  }
                  inputValue={isDriverAgreement ? undefined : query}
                  filterOptions={(options) => options}
                  disabled={Boolean(busy) || !role}
                  slotProps={{
                    popper: {
                      modifiers: [
                        {
                          name: "preventOverflow",
                          options: { altAxis: true, tether: false, padding: 8 },
                        },
                      ],
                    },
                    paper: {
                      elevation: 0,
                      sx: {
                        my: 0.75,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2.5,
                        boxShadow: 3,
                        overflow: "hidden",
                      },
                    },
                    listbox: {
                      sx: {
                        p: 0.75,
                        maxHeight: "min(360px, 45dvh)",
                        "& .MuiAutocomplete-option": {
                          px: 1.5,
                          py: 1.75,
                          alignItems: "flex-start",
                          borderBottom: "1px solid",
                          borderColor: "divider",
                          "&:last-child": { borderBottom: 0 },
                          "&.Mui-focused": { bgcolor: "action.hover" },
                          "&[aria-selected='true']": {
                            bgcolor: "background.main",
                          },
                        },
                      },
                    },
                  }}
                  getOptionLabel={(option) =>
                    getAgreementPartyDetails(option).name || String(option.id)
                  }
                  isOptionEqualToValue={(option, value) =>
                    String(option.id) === String(value.id)
                  }
                  onInputChange={(_, value, reason) => {
                    if (reason === "input" || reason === "clear")
                      setQuery(value);
                  }}
                  onChange={(_, value) => {
                    setSelectedParties(isDriverAgreement ? (value ? [value] : []) : value);
                    setQuery("");
                    setActionError("");
                  }}
                  noOptionsText={t(
                    partiesError
                      ? "agreements.counterparties_error"
                      : isDriverAgreement ? "agreements.no_drivers" : "agreements.no_counterparties",
                  )}
                  renderOption={({ key, ...props }, option) => (
                    <Box component="li" key={key} {...props}>
                      <PartyDetails party={option} interactive={false} />
                    </Box>
                  )}
                  renderInput={(params) => (
                    <FormInput
                      {...params}
                      fullWidth
                      size="small"
                      label={t(isDriverAgreement ? "ui.select_driver" : "agreements.choose_participants")}
                      placeholder={t(isDriverAgreement ? "agreements.search_driver" : "agreements.search_counterparty")}
                      sx={{
                        "& .MuiInputBase-input": {
                          fontSize: { xs: 16, sm: "inherit" },
                        },
                      }}
                    />
                  )}
                />
                {partiesError && (
                  <Alert
                    severity="error"
                    action={
                      <PrimaryButton
                        variant="text"
                        size="small"
                        onClick={() => setPartiesAttempt((value) => value + 1)}
                        text={t("agreements.retry")}
                      />
                    }
                  >
                    {t("agreements.counterparties_error")}
                  </Alert>
                )}
                {selectedParties.map((party) => (
                  <Paper
                    key={party.id}
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      boxShadow: "0 2px 8px rgba(22, 36, 62, 0.035)",
                    }}
                  >
                    <PartyDetails party={party} detailed />
                  </Paper>
                ))}
              </>
            ) : detailsError ? (
              <Alert
                severity="error"
                action={
                  <PrimaryButton
                    variant="text"
                    size="small"
                    onClick={() => setDetailsAttempt((value) => value + 1)}
                    text={t("agreements.retry")}
                  />
                }
              >
                {detailsError}
              </Alert>
            ) : !agreement ? (
              <CircularProgress size={24} />
            ) : (
              <>
                <Typography variant="caption" color="text.secondary">
                  {t("agreements.uploaded_at")}:{" "}
                  <DateValue value={agreement.created_at} />
                </Typography>
                {agreement.is_signable && (
                  <PrimaryButton
                    variant="text"
                    disabled={Boolean(busy) || isEditing}
                    isLoading={detailsLoading}
                    onClick={() => setDetailsAttempt((value) => value + 1)}
                    text={t("agreements.refresh")}
                  />
                )}
                {agreement.withdrew_at && (
                  <Typography variant="caption">
                    {t("agreements.closed_at")}:{" "}
                    <DateValue value={agreement.withdrew_at} />
                  </Typography>
                )}
                {agreement.participants.map((participant) => (
                  <Paper
                    key={participant.id || participant.account_id}
                    variant="outlined"
                    sx={(theme) => ({
                      p: 2,
                      borderRadius: 3,
                      boxShadow: "0 2px 8px rgba(22, 36, 62, 0.035)",
                      borderColor: participant.is_me
                        ? alpha(theme.palette.primary.main, 0.25)
                        : "divider",
                    })}
                  >
                    <Stack
                      spacing={1.5}
                      sx={{ "& > .MuiChip-root": { alignSelf: "flex-start" } }}
                    >
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                        {participant.is_me && (
                          <Chip
                            label={t("agreements.you")}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                        )}
                        {participant.owner && (
                          <Chip
                            label={t("agreements.owner")}
                            size="small"
                            variant="outlined"
                          />
                        )}
                      </Box>
                      <PartyDetails
                        detailed
                        party={
                          participant.is_me
                            ? { ...ownParty, ...participant }
                            : participant
                        }
                      />
                      <AgreementStatus
                        agreement={agreement}
                        participant={participant}
                      />
                      {participant.withdrew_at ? (
                        <Typography variant="caption">
                          {t("agreements.left_at")}:{" "}
                          <DateValue value={participant.withdrew_at} />
                        </Typography>
                      ) : (
                        participant.action_at && (
                          <Typography variant="caption">
                            <DateValue value={participant.action_at} />
                          </Typography>
                        )
                      )}
                      {participant.is_me &&
                        permissions.canSign &&
                        !isEditing && (
                          <Stack spacing={1}>
                            <PrimaryButton
                              component="a"
                              href={signUrl || undefined}
                              target="_blank"
                              rel="noopener noreferrer"
                              disabled={Boolean(busy) || !signUrl}
                              text={t("agreements.sign")}
                              sx={{ minHeight: 44 }}
                            />
                            {!signUrl && (
                              <Alert severity="info">
                                {t("agreements.signature_unavailable")}
                              </Alert>
                            )}
                          </Stack>
                        )}
                      {participant.is_me && permissions.canRespond && (
                        <Stack spacing={1}>
                          <PrimaryButton
                            color="success"
                            disabled={Boolean(busy)}
                            isLoading={busy === "accept"}
                            onClick={() => submit("accept")}
                            text={t("agreements.accept")}
                          />
                          <PrimaryButton
                            variant="outlined"
                            error
                            disabled={Boolean(busy)}
                            isLoading={busy === "deny"}
                            onClick={() => submit("deny")}
                            text={t("agreements.deny")}
                          />
                        </Stack>
                      )}
                      {participant.is_me &&
                        permissions.canEdit &&
                        (isEditing ? (
                          <Stack spacing={1.5}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {t(
                                agreement.is_signable
                                  ? "agreements.signature_edit_hint"
                                  : "agreements.edit_hint",
                              )}
                            </Typography>
                            {filePicker}
                            <PrimaryButton
                              disabled={
                                Boolean(busy) ||
                                isValidating ||
                                (!file && !agreement.is_signable) ||
                                Boolean(fileError)
                              }
                              isLoading={busy === "update"}
                              onClick={() => submit("update")}
                              text={t(
                                agreement.is_signable && !file
                                  ? "agreements.resend"
                                  : "agreements.save_changes",
                              )}
                              sx={{ minHeight: 44 }}
                            />
                            <PrimaryButton
                              variant="text"
                              disabled={Boolean(busy)}
                              onClick={cancelEditing}
                              text={t("agreements.cancel_edit")}
                              sx={{ minHeight: 44 }}
                            />
                          </Stack>
                        ) : (
                          <PrimaryButton
                            variant="outlined"
                            startIcon={<EditOutlinedIcon />}
                            disabled={Boolean(busy)}
                            onClick={startEditing}
                            text={t("agreements.edit")}
                            sx={{ minHeight: 44 }}
                          />
                        ))}
                      {participant.is_me &&
                        !isEditing &&
                        permissions.canLeave &&
                        (confirmLeave ? (
                          <Alert severity="warning">
                            {t(
                              closeMode === "leave"
                                ? "agreements.leave_hint"
                                : "agreements.cancel_agreement_hint",
                            )}
                            <Stack
                              direction={{ xs: "column", sm: "row" }}
                              spacing={1}
                              sx={{ mt: 1 }}
                            >
                              <PrimaryButton
                                variant="text"
                                size="small"
                                error
                                disabled={Boolean(busy)}
                                isLoading={busy === "leave"}
                                onClick={() => submit("leave")}
                                text={t(
                                  closeMode === "leave"
                                    ? "agreements.leave_confirm"
                                    : "agreements.cancel_agreement_confirm",
                                )}
                              />
                              <PrimaryButton
                                variant="text"
                                size="small"
                                disabled={Boolean(busy)}
                                onClick={() => setConfirmLeave(false)}
                                text={t("common.back")}
                              />
                            </Stack>
                          </Alert>
                        ) : (
                          <PrimaryButton
                            error
                            variant="text"
                            disabled={Boolean(busy)}
                            onClick={() => setConfirmLeave(true)}
                            text={t(
                              closeMode === "leave"
                                ? "agreements.leave"
                                : "agreements.cancel",
                            )}
                          />
                        ))}
                    </Stack>
                  </Paper>
                ))}
              </>
            )}
            {isCreate && (
              <>
                <Divider />
                {filePicker}
                <Typography variant="caption" color="text.secondary">
                  {t(
                    isSignable
                      ? "agreements.signature_create_hint"
                      : "agreements.create_hint",
                  )}
                </Typography>
                <FormControlLabel
                  control={
                    <Switch
                      checked={isSignable}
                      onChange={(_, checked) => {
                        setIsSignable(checked);
                        setActionError("");
                      }}
                      disabled={Boolean(busy)}
                    />
                  }
                  label={t("agreements.signature_with_eds")}
                  sx={{
                    m: 0,
                    "& .MuiFormControlLabel-label": { fontSize: 14 },
                  }}
                />
                {isDriverAgreement && isSignable && (
                  <Typography variant="caption" color="text.secondary">
                    {t("agreements.driver_signature_hint")}
                  </Typography>
                )}
                {tooManyParties && (
                  <Alert severity="warning">
                    {oneCounterpartyMessage}
                  </Alert>
                )}
              </>
            )}
          </Stack>
          <Box
            component="section"
            aria-label={t("agreements.preview")}
            sx={{
              p: { xs: 1, sm: 2 },
              bgcolor: "grey.100",
              display: "flex",
              flexDirection: "column",
              minWidth: 0,
              minHeight: {
                xs: document.url || document.loading ? "65dvh" : 220,
                md: 0,
              },
            }}
          >
            {document.loading ? (
              <Stack sx={{ m: "auto", alignItems: "center" }} spacing={2}>
                <CircularProgress />
                <Typography>{t("agreements.loading_pdf")}</Typography>
              </Stack>
            ) : document.error ? (
              <Alert
                severity="error"
                action={
                  <PrimaryButton
                    variant="text"
                    size="small"
                    onClick={() => {
                      setDocument({ url: "", loading: true, error: false });
                      setFileVersion((value) => value + 1);
                    }}
                    text={t("agreements.retry")}
                  />
                }
              >
                {t("agreements.preview_error")}
              </Alert>
            ) : document.url ? (
              <>
                {file && !isCreate && (
                  <Alert severity="info" sx={{ mb: 1 }}>
                    {t("agreements.unsent_preview")}
                  </Alert>
                )}
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1}
                  sx={{
                    display: { xs: "flex", md: "none" },
                    mb: 1.5,
                    flexShrink: 0,
                  }}
                >
                  <PrimaryButton
                    component="a"
                    href={document.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    sx={{ minHeight: 44, flex: 1 }}
                    text={t("agreements.open_pdf")}
                  />
                  <PrimaryButton
                    component="a"
                    href={document.url}
                    download={file?.name || agreement?.name || "agreement.pdf"}
                    variant="outlined"
                    startIcon={<DownloadOutlinedIcon />}
                    sx={{ minHeight: 44, flex: 1 }}
                    text={t("agreements.download")}
                  />
                </Stack>
                <Box
                  component="object"
                  data={document.url}
                  type="application/pdf"
                  aria-label={
                    file?.name || agreement?.name || t("agreements.preview")
                  }
                  sx={{
                    flex: 1,
                    width: "100%",
                    minHeight: { xs: "60dvh", md: 0 },
                    border: 0,
                    borderRadius: 1,
                    bgcolor: "background.paper",
                  }}
                >
                  <Stack spacing={2} sx={{ p: 3 }}>
                    <Typography>{t("agreements.preview_fallback")}</Typography>
                    <PrimaryButton
                      variant="text"
                      component="a"
                      href={document.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      text={t("agreements.open_pdf")}
                    />
                    <PrimaryButton
                      variant="text"
                      component="a"
                      href={document.url}
                      download={
                        file?.name || agreement?.name || "agreement.pdf"
                      }
                      text={t("agreements.download")}
                    />
                  </Stack>
                </Box>
              </>
            ) : (
              <Stack
                spacing={2}
                sx={{
                  m: "auto",
                  p: 3,
                  textAlign: "center",
                  alignItems: "center",
                }}
              >
                <DescriptionOutlinedIcon
                  sx={{ fontSize: 64, color: "text.disabled" }}
                />
                <Typography color="text.secondary">
                  {t("agreements.preview_empty")}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {t("agreements.file_hint")}
                </Typography>
              </Stack>
            )}
          </Box>
        </Box>
      </DialogContent>
      <DialogActions
        sx={{
          px: 2,
          borderTop: "1px solid",
          borderColor: "divider",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
          pb: { xs: "max(12px, env(safe-area-inset-bottom, 0px))", sm: 1 },
        }}
      >
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: { xs: "none", sm: "block" } }}
        >
          {t("agreements.close_hint")}
        </Typography>
        {busy && <CircularProgress size={20} />}
        <PrimaryButton
          variant="text"
          onClick={close}
          disabled={Boolean(busy)}
          text={t("ui.close")}
          sx={{ minHeight: 44, width: { xs: "100%", sm: "auto" }, minWidth: 0 }}
        />
      </DialogActions>
    </Dialog>
  );
}
