import { useCachedSearch } from "../../shared/hooks/use-cached-search.js";
import FormInput from "../../shared/ui/input/form-input";
import RootLayout from "../../components/layout/root-layout";
import AddLeadForm from "../../features/leads/add-lead-form";
import ViewTabs from "../../shared/ui/view-tabs";
import LeadListContainer from "../../components/leads/lead-list-container";
import LeadStatusFilter from "../../components/leads/lead-status-filter";
import RenderErrorContext from "../../shared/ui/errors/render-error-context";
import SearchRounded from "@mui/icons-material/SearchRounded";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Chip,
  InputAdornment,
  Paper,
  Typography,
} from "@mui/material";
import { DRAFT_OPTION, STATUS_OPTIONS } from "../../shared/const/leads";
import { getDefaultListView } from "../../shared/helpers/get-default-list-view.js";
import { useFormDefaultValues } from "../../shared/hooks/leads/use-form-default-values";
import { useLeadsStore } from "../../app/store/leads/leads-store";
import { useNotificationsStore } from "../../app/store/notifications/noti-store";
import { NOTIFICATION_TYPE } from "../../shared/const/notification-types";
import { parserNotificationType } from "../../shared/helpers/notifications/parse-notification-type";
import { useTranslation } from "react-i18next";
import { useStatusUrlFilter } from "../../shared/hooks/use-status-url-filter.js";

const ActiveLeads = () => {
  const { statuses: selectedStatuses, setStatuses: setSelectedStatuses, page, setPage } = useStatusUrlFilter(
    STATUS_OPTIONS, { multiple: true, exclusiveValue: DRAFT_OPTION.value },
  );
  const [search, setSearch] = useCachedSearch("active-leads-search");
  const [openForm, setOpenForm] = useState(false);
  const [view, setSelectedView] = useState(getDefaultListView);

  const leads = useLeadsStore((state) => state.leads);
  const fetchLeads = useLeadsStore((state) => state.fetchLeads);
  const clearCurrentLead = useLeadsStore((state) => state.clearCurrentLead);
  const newNotification = useNotificationsStore(
    (state) => state.newNotification,
  );
  const count = useLeadsStore((state) => state.count);
  const perPage = useLeadsStore((state) => state.perPage);
  const isLoading = useLeadsStore((state) => state.isLoading);
  const error = useLeadsStore((state) => state.error);

  const { t, i18n } = useTranslation();
  const { notification_type } = parserNotificationType(
    newNotification?.type || "",
  );

  const deafultValues = useFormDefaultValues();

  const showDrafts = selectedStatuses.includes(DRAFT_OPTION.value);
  const filterStatuses = STATUS_OPTIONS.filter((option) =>
    selectedStatuses.includes(option.value),
  );
  const isLeadsEmpty = leads?.length === 0;

  const handleOpenForm = () => {
    setOpenForm(true);
  };

  const handlePageChange = (_, value) => {
    setPage(value);
  };

  const handleStatusClick = (value) => {
    setSelectedStatuses((previous) => {
      if (!value) return [];
      if (value === DRAFT_OPTION.value) {
        return previous.includes(value) ? [] : [value];
      }

      const statuses = previous.filter((status) => status !== DRAFT_OPTION.value);
      return statuses.includes(value)
        ? statuses.filter((status) => status !== value)
        : [...statuses, value];
    });
  };

  useEffect(() => {
    clearCurrentLead();
  }, [clearCurrentLead]);

  useEffect(() => {
    if (notification_type === NOTIFICATION_TYPE.lead) {
      fetchLeads(useLeadsStore.getState().leadsParams);
    }
  }, [newNotification, notification_type, fetchLeads]);

  useEffect(() => {
    const value = search.trim();
    const timer = setTimeout(
      () => {
        fetchLeads({
          page,
          is_draft: showDrafts ? 1 : 0,
          ...(!showDrafts && selectedStatuses.length
            ? { status: selectedStatuses }
            : {}),
          ...(value ? { [/^\d+$/.test(value) ? "num" : "q"]: value } : {}),
        });
      },
      value ? 300 : 0,
    );

    return () => clearTimeout(timer);
  }, [page, selectedStatuses, showDrafts, search, fetchLeads]);

  return (
    <RootLayout
      withoutDataCheck
      sx={{
        width: "100%",
        minWidth: 0,
        p: { xs: 1.5, sm: 3 },
        pl: { sm: "calc(20vw + 24px)" },
      }}
    >
      <Box sx={{ mb: 2.5 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
            mb: 0.5,
          }}
        >
          <Typography
            component="h1"
            sx={{
              fontSize: { xs: 22, sm: 24 },
              fontWeight: 700,
              color: "font_color.heading",
            }}
          >
            {t(showDrafts ? "active_leads.drafts_title" : "active_leads.title")}
          </Typography>
          <Chip
            size="small"
            label={
              isLoading
                ? "—"
                : `${Number(count).toLocaleString(i18n.resolvedLanguage)} ${t("dashboard.lead_count", { count: Number(count) })}`
            }
            sx={{
              bgcolor: "background.main",
              color: "primary.main",
              fontSize: 11,
              fontWeight: 600,
              maxWidth: "100%",
            }}
          />
        </Box>
        <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
          {t("active_leads.description")}
        </Typography>
      </Box>

      {showDrafts && (
        <Alert severity="warning" sx={{ my: 1 }}>
          {t("active_leads.drafts_description")}
        </Alert>
      )}

      {error && <RenderErrorContext error={error} />}

      <Paper
        variant="outlined"
        sx={{
          p: { xs: 1.5, sm: 2 },
          mb: 2,
          borderRadius: 3,
          minWidth: 0,
        }}
      >
        <ViewTabs
          view={view}
          withoutKanban
          handleOpenForm={handleOpenForm}
          setView={setSelectedView}
          sx={{
            width: "auto",
            mx: 0,
            pb: 2,
            "& .MuiToggleButton-root": { minWidth: 44, minHeight: 44 },
          }}
        />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              sm: "minmax(0, 1fr) minmax(0, .75fr)",
            },
            gap: 2,
          }}
        >
          <FormInput
            id="active-leads-search"
            label={t(
              showDrafts
                ? "active_leads.search_drafts"
                : "active_leads.search_leads",
            )}
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            size="small"
            fullWidth
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded
                      sx={{ fontSize: 20, color: "text.secondary" }}
                    />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              minWidth: 0,
              "& .MuiOutlinedInput-root": { minHeight: 44, borderRadius: 2.5 },
              "& .MuiInputBase-input": { fontSize: { xs: 16, sm: 14 } },
            }}
          />

          <LeadStatusFilter
            selectedStatuses={selectedStatuses}
            onToggleStatus={handleStatusClick}
          />
        </Box>
      </Paper>

      <LeadListContainer
        responsive
        leads={leads}
        view={view}
        isLeadsEmpty={isLeadsEmpty}
        filterStatuses={filterStatuses}
        searchQuery={search}
        onResetFilters={() => {
          setSelectedStatuses([]);
          setSearch("");
        }}
        page={page}
        count={count}
        perPage={perPage}
        isLoading={isLoading}
        handlePageChange={handlePageChange}
      />

      {openForm && (
        <AddLeadForm
          openForm={openForm}
          setOpenForm={setOpenForm}
          initialValues={deafultValues}
          onSaved={({ isDraft }) => {
            setSelectedStatuses(isDraft ? [DRAFT_OPTION.value] : []);
            setSearch("");
          }}
        />
      )}
    </RootLayout>
  );
};

export default ActiveLeads;
