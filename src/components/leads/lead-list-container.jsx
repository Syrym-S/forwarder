import LeadCard from "./lead-card";
import LeadsTable from "./leads-table";
import LeadKanbanTable from "./lead-kanban-table";
import TableSkeleton from "../../shared/ui/table-skeleton";
import CardListSkeleton from "../../shared/ui/card-list-skeleton";
import ManageSearchRounded from "@mui/icons-material/ManageSearchRounded";

import { useTranslation } from "react-i18next";
import { VIEWS } from "../../shared/const/leads";
import { Box, Button, Pagination, Paper, Typography, useMediaQuery } from "@mui/material";

const LeadListContainer = ({
  leads,
  view,
  isLeadsEmpty,
  filterStatus,
  filterStatuses,
  searchQuery = "",
  onResetFilters,
  page,
  count,
  perPage,
  isLoading,
  handlePageChange,
  responsive = false,
}) => {
  const { t, i18n } = useTranslation();
  const statusLabels = (filterStatuses ?? (filterStatus ? [filterStatus] : []))
    .map((option) => t(option.label));
  const query = searchQuery.trim();
  const hasFilters = statusLabels.length > 0 || Boolean(query);
  const formattedStatuses = new Intl.ListFormat(i18n.resolvedLanguage, {
    style: "long", type: "conjunction",
  }).format(statusLabels.map((label) => `«${label}»`));

  const isSmallScreen = useMediaQuery((theme) => theme.breakpoints.down("sm"));

  const PAGE_COUNT = Math.max(1, Math.ceil(count / Math.max(perPage, 1)));
  const isCardsView = view === VIEWS.cards;
  const isTableView = view === VIEWS.table;
  const isKanbanView = view === VIEWS.kanban;
  const cardsLayout = {
    width: { xs: "100%", sm: "60%" },
    mx: "auto",
    display: "grid",
    my: "10px",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: 1.5,
  };

  if (isLoading && isTableView) return <TableSkeleton />;

  if (isLoading && isCardsView) return <CardListSkeleton sx={cardsLayout} />;

  return (
    <>
      {!isLoading && isLeadsEmpty && (
        <Paper
          variant="outlined"
          role="status"
          aria-live="polite"
          sx={{
            width: responsive
              ? "100%"
              : {
                  xs: "100%",
                  sm: "60%",
                },
            my: 2,
            mx: "auto",
            py: { xs: 4, sm: 6 },
            px: { xs: 2, sm: 3 },
            borderRadius: 3,
            textAlign: "center",
          }}
        >
          <Box sx={{
            width: 64, height: 64, mx: "auto", mb: 2,
            display: "grid", placeItems: "center", borderRadius: "50%",
            bgcolor: "action.hover", color: "primary.main",
          }}>
            <ManageSearchRounded sx={{ fontSize: 32 }} />
          </Box>
          <Typography component="h2" sx={{ fontSize: { xs: 18, sm: 20 }, fontWeight: 700, mb: 1 }}>
            {t(statusLabels.length > 1
              ? "active_leads.empty_statuses_title"
              : statusLabels.length === 1
                ? "active_leads.empty_status_title"
                : query ? "active_leads.empty_search_title" : "active_leads.empty_list")}
          </Typography>
          <Box sx={{ maxWidth: 560, mx: "auto", color: "text.secondary", overflowWrap: "anywhere" }}>
            {statusLabels.length > 0 && (
              <Typography sx={{ fontSize: 14, lineHeight: 1.7 }}>
                {statusLabels.length > 1
                  ? t("active_leads.empty_statuses", { statuses: formattedStatuses })
                  : t("active_leads.empty_status", { status: statusLabels[0] })}
              </Typography>
            )}
            {query && (
              <Typography sx={{ fontSize: 14, lineHeight: 1.7 }}>
                {t("active_leads.empty_search", { query })}
              </Typography>
            )}
            <Typography sx={{ fontSize: 14, lineHeight: 1.7, mt: hasFilters ? 0.75 : 0 }}>
              {t(hasFilters ? "active_leads.empty_filters_hint" : "active_leads.empty_list_hint")}
            </Typography>
          </Box>
          {hasFilters && onResetFilters && (
            <Button variant="outlined" onClick={onResetFilters} sx={{ mt: 2.5, minHeight: 44, borderRadius: 2.5, textTransform: "none" }}>
              {t("active_leads.reset_filters")}
            </Button>
          )}
        </Paper>
      )}

      {isCardsView && !isLeadsEmpty && (
        <Box sx={cardsLayout}>
          {leads.map((lead) => (
            <LeadCard key={lead.id} lead={lead} />
          ))}
        </Box>
      )}

      {isTableView && !isLeadsEmpty && (
        <LeadsTable leads={leads} responsive={responsive} />
      )}

      {isKanbanView && !isLeadsEmpty && <LeadKanbanTable leads={leads} />}

      {!isLoading && !isLeadsEmpty && (
        <Pagination
          size={responsive && isSmallScreen ? "small" : "medium"}
          siblingCount={responsive && isSmallScreen ? 0 : 1}
          aria-label={t("active_leads.pagination.label")}
          getItemAriaLabel={(type, pageNumber, selected) => {
            if (type.endsWith("ellipsis")) return undefined;
            return t(
              `active_leads.pagination.${type === "page" && selected ? "selected_page" : type}`,
              { page: pageNumber },
            );
          }}
          shape="rounded"
          page={page}
          count={PAGE_COUNT}
          onChange={handlePageChange}
          sx={{
            width: "fit-content",
            maxWidth: "100%",
            ...(responsive ? { my: 3 } : {}),
            mx: "auto",

            "& .MuiPaginationItem-root": {
              color: "#1F2937",
              fontWeight: 500,
              ...(responsive
                ? { minWidth: { xs: 36, sm: 40 }, height: { xs: 44, sm: 40 } }
                : {}),
            },

            "& .MuiPaginationItem-root.Mui-selected": {
              backgroundColor: "primary.main",
              color: "#fff",

              "&:hover": {
                backgroundColor: "primary.main",
              },
            },
          }}
        />
      )}
    </>
  );
};

export default LeadListContainer;
