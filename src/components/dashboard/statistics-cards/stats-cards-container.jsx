import { useTranslation } from "react-i18next";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Popover,
  Skeleton,
  Typography,
} from "@mui/material";
import { useEffect, useId, useState } from "react";
import { useStatsStore } from "../../../app/store/stats/use-stats-store";

import StatsHeader from "./stats-header";
import StatsComparison from "./stats-comparison";
import BarChartOutlined from "@mui/icons-material/BarChartOutlined";
import dayjs from "dayjs";
import CustomSelect from "../../../shared/ui/input/custom-select";
import FormInput from "../../../shared/ui/input/form-input";
import PrimaryButton from "../../../shared/ui/button/primary-button";
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import AccountBalanceWalletOutlined from "@mui/icons-material/AccountBalanceWalletOutlined";
import GavelOutlined from "@mui/icons-material/GavelOutlined";
import CalendarMonthOutlined from "@mui/icons-material/CalendarMonthOutlined";
import CloseOutlined from "@mui/icons-material/CloseOutlined";
import Tooltip from "../../../shared/ui/action-tooltip";
import SectionArrowLink from "../../../shared/ui/button/section-arrow-link";
import { ACTIVE_LEAD_STATUS_OPTIONS } from "../../../shared/const/leads";
import { buildStatusListPath } from "../../../shared/lib/list-url-filters.js";
import { getCompletedLeadsPath } from "./stats-navigation.js";

const formatMoney = (value, language) => {
  if (value === null || value === undefined) return null;

  return new Intl.NumberFormat(language, {
    maximumFractionDigits: 2,
  }).format(value);
};

const PERIOD_OPTIONS = [
  { value: "day", label: "dashboard.day" },
  {
    value: "week",
    label: "dashboard.week",
  },
  {
    value: "month",
    label: "dashboard.month",
  },
  {
    value: "year",
    label: "dashboard.year",
  },
  {
    value: "custom",
    label: "dashboard.select_period",
  },
];

const StatCard = ({
  title,
  count = 0,
  countLabelKey,
  currencies = [],
  valueKey,
  emptyText,
  canBeFiltered,
  filterKey,
  filter,
  onFilterChange,
  isLoading,
  featured = false,
  detailsPath,
  icon: Icon = LocalShippingOutlined,
}) => {
  const { t, i18n } = useTranslation();
  const [isComparing, setIsComparing] = useState(false);
  const [calendarAnchor, setCalendarAnchor] = useState(null);
  const [draftFilter, setDraftFilter] = useState(filter ?? {});
  const calendarId = useId();
  const comparisonId = useId();
  const comparisonTitleId = useId();
  const isCalendarOpen = Boolean(calendarAnchor);
  const { period, from, to } = draftFilter;
  const dateRange = { from, to };
  const setDateRange = (update) =>
    setDraftFilter((prev) => ({ ...prev, ...update(prev) }));
  const handlePeriodChange = (event) =>
    setDraftFilter((prev) => ({ ...prev, period: event.target.value }));
  const isRangeInvalid = period === "custom" && (!from || !to || from > to);
  const applyFilter = () => {
    if (isRangeInvalid) return;
    const hasChanged =
      period !== filter.period ||
      (period === "custom" && (from !== filter.from || to !== filter.to));
    if (hasChanged) onFilterChange({ ...draftFilter });
    setCalendarAnchor(null);
  };
  const periodLabel =
    filter?.period === "custom"
      ? filter.from && filter.to && filter.from <= filter.to
        ? dayjs(filter.from).format("DD.MM.YYYY") +
          " — " +
          dayjs(filter.to).format("DD.MM.YYYY")
        : t("dashboard.enter_valid_period")
      : t(
          PERIOD_OPTIONS.find((option) => option.value === filter?.period)
            ?.label || "",
        );

  const comparisonAction = canBeFiltered && filterKey === "leads" && (
    <PrimaryButton
      size="small"
      text={t("dashboard.compare")}
      startIcon={<BarChartOutlined sx={{ fontSize: 18 }} />}
      variant="outlined"
      disableElevation
      aria-haspopup="dialog"
      aria-expanded={isComparing}
      aria-controls={isComparing ? comparisonId : undefined}
      onClick={() => setIsComparing(true)}
      sx={{
        width: { xs: "100%", sm: "auto" },
        minHeight: { xs: 34, sm: 36 },
        px: 1,
        py: 0.5,
        fontSize: 12,
        flexShrink: 0,
        borderRadius: 2,
        textTransform: "none",
      }}
    />
  );

  return (
    <>
      <Box
        aria-busy={isLoading}
        sx={{
          minWidth: 0,
          position: "relative",
          minHeight: { xs: featured ? 80 : 100, sm: 190 },
          p: { xs: 1.25, sm: 1.75 },
          bgcolor: {
            xs: featured ? "background.main" : "background.paper",
            sm: "background.paper",
          },
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2.5,
          boxShadow: "none",
          boxSizing: "border-box",
          display: { xs: featured ? "grid" : "flex", sm: "flex" },
          flexDirection: "column",
          gridTemplateColumns: "24px minmax(0, 1fr)",
          columnGap: 1,
          alignContent: "center",
          gridColumn: { xs: featured ? "1 / -1" : "auto", sm: "auto" },
          order: { xs: canBeFiltered ? 0 : 3, sm: 0 },
        }}
      >
        <Box
          sx={{
            display: { xs: featured ? "contents" : "flex", sm: "flex" },
            justifyContent: "space-between",
            gap: 1,
            alignItems: "center",
            mb: { xs: 0.5, sm: 1 },
            pr: { xs: 0, sm: canBeFiltered ? 5.5 : 0 },
          }}
        >
          <Box
            sx={{
              display: { xs: featured ? "contents" : "flex", sm: "flex" },
              alignItems: "center",
              gap: { xs: 0.5, sm: 1 },
              minWidth: 0,
            }}
          >
            <Box
              sx={{
                display: "grid",
                placeItems: "center",
                width: { xs: 24, sm: 32 },
                height: { xs: 24, sm: 32 },
                flexShrink: 0,
                borderRadius: 2,
                bgcolor: "background.main",
                color: "primary.main",
                gridColumn: 1,
                gridRow: "1 / span 3",
                alignSelf: "center",
              }}
            >
              <Box component={Icon} sx={{ fontSize: { xs: 16, sm: 19 } }} />
            </Box>
            <Typography
              title={title}
              sx={{
                fontSize: { xs: 11, sm: 13 },
                fontWeight: 600,
                color: "font_color.heading",
                lineHeight: 1.35,
                overflowWrap: "anywhere",
                gridColumn: 2,
              }}
            >
              {title}
            </Typography>
          </Box>
        </Box>

        {canBeFiltered && (
          <Popover
            open={isCalendarOpen}
            anchorEl={calendarAnchor}
            onClose={() => setCalendarAnchor(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
            slotProps={{
              paper: {
                id: calendarId,
                role: "dialog",
                "aria-label": `${t("dashboard.period")}: ${title}`,
                sx: {
                  mt: 1,
                  width: 300,
                  maxWidth: "calc(100vw - 32px)",
                  borderRadius: 3,
                  border: "1px solid #E3E8EF",
                  boxShadow: "0 8px 32px rgba(22, 36, 62, 0.12)",
                },
              },
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                p: 2,
                "& .MuiTextField-root": { width: "100%", minWidth: 0 },
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  fontSize: "0.85rem",
                  bgcolor: "#FAFBFD",
                },
              }}
            >
              <Typography
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: "font_color.heading",
                }}
              >
                {t("dashboard.period_selection")}
              </Typography>
              <CustomSelect
                options={PERIOD_OPTIONS.map((option) => ({
                  ...option,
                  label: t(option.label),
                }))}
                value={period}
                label={t("dashboard.period")}
                onChange={handlePeriodChange}
              />

              {period === "custom" && (
                <>
                  <FormInput
                    type="date"
                    size="small"
                    label={t("dashboard.from")}
                    value={dateRange.from}
                    error={Boolean(from && to && from > to)}
                    onChange={(event) =>
                      setDateRange((prev) => ({
                        ...prev,
                        from: event.target.value,
                      }))
                    }
                    slotProps={{
                      inputLabel: {
                        shrink: true,
                      },
                    }}
                  />

                  <FormInput
                    type="date"
                    size="small"
                    label={t("dashboard.to")}
                    value={dateRange.to}
                    onChange={(event) =>
                      setDateRange((prev) => ({
                        ...prev,
                        to: event.target.value,
                      }))
                    }
                    slotProps={{
                      inputLabel: {
                        shrink: true,
                      },
                      htmlInput: {
                        min: dateRange.from,
                      },
                    }}
                  />
                </>
              )}
              <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
                <Button
                  onClick={() => setCalendarAnchor(null)}
                  sx={{ textTransform: "none" }}
                >
                  {t("dashboard.cancel")}
                </Button>
                <Button
                  variant="contained"
                  disableElevation
                  disabled={isRangeInvalid}
                  onClick={applyFilter}
                  sx={{ borderRadius: 2, textTransform: "none" }}
                >
                  {t("dashboard.apply")}
                </Button>
              </Box>
            </Box>
          </Popover>
        )}

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            mb: 0.75,
            gridColumn: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: 0.75, minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: { xs: 24, sm: 26 },
                lineHeight: 1.1,
                letterSpacing: "-0.035em",
                fontVariantNumeric: "tabular-nums",
                fontWeight: 700,
                color: "font_color.heading",
                maxWidth: "100%",
                overflowWrap: "anywhere",
              }}
            >
              {isLoading ? <Skeleton width={50} /> : count}
            </Typography>

            <Typography
              sx={{
                fontSize: { xs: 10, sm: 12 },
                color: "text.secondary",
              }}
            >
              {t(countLabelKey, { count })}
            </Typography>
          </Box>
          {detailsPath && (
            <SectionArrowLink to={detailsPath} label={t("dashboard.open_stat_list", { title })} />
          )}
        </Box>

        {isLoading ? (
          <Skeleton width="45%" sx={{ gridColumn: 2 }} />
        ) : currencies?.length > 0 ? (
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 0.75,
              mb: { xs: 0, sm: "auto" },
              gridColumn: 2,
            }}
          >
            {currencies.map((item) => {
              const value = valueKey ? item[valueKey] : null;

              if (value === null || value === undefined) {
                return null;
              }

              return (
                <Typography
                  key={item.currency}
                  sx={{
                    fontSize: { xs: 10, sm: 12 },
                    fontWeight: 600,
                    color: "color.slate_2",
                    bgcolor: "background.default",
                    borderRadius: 1.5,
                    px: 0.75,
                    py: 0.25,
                    maxWidth: "100%",
                    overflowWrap: "anywhere",
                    fontVariantNumeric: "tabular-nums",
                    lineHeight: 1.4,
                  }}
                >
                  {formatMoney(value, i18n.resolvedLanguage)} {item.currency}
                </Typography>
              );
            })}
          </Box>
        ) : (
          emptyText && (
            <Typography
              sx={{
                fontSize: 12,
                color: "text.secondary",
                gridColumn: 2,
              }}
            >
              {emptyText}
            </Typography>
          )
        )}

        {canBeFiltered && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: { xs: "nowrap", sm: "wrap" },
              gap: 0.75,
              mt: "auto",
              pt: { xs: 0.5, sm: 1 },
            }}
          >
            <Typography
              sx={{
                display: "flex",
                alignItems: "center",
                flex: { xs: "1 1 0", sm: "1 1 120px" },
                minWidth: 0,
                gap: 0.5,
                fontSize: { xs: 10, sm: 11 },
                lineHeight: 1.4,
                color: "text.secondary",
                overflowWrap: "anywhere",
              }}
            >
              <CalendarMonthOutlined sx={{ fontSize: 14, flexShrink: 0 }} />
              {t("dashboard.for_period")}: {periodLabel}
            </Typography>
            <Tooltip title={t("dashboard.select_period")}>
              <IconButton
                aria-label={`${t("dashboard.select_period")}: ${title}`}
                aria-haspopup="dialog"
                aria-expanded={isCalendarOpen}
                aria-controls={isCalendarOpen ? calendarId : undefined}
                onClick={(event) => {
                  setDraftFilter({ ...filter });
                  setCalendarAnchor(event.currentTarget);
                }}
                sx={{
                  position: { xs: "static", sm: "absolute" },
                  top: 15,
                  right: 15,
                  flexShrink: 0,
                  width: { xs: 28, sm: 36 },
                  height: { xs: 28, sm: 36 },
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor: isCalendarOpen ? "primary.main" : "#E3E8EF",
                  color: isCalendarOpen ? "primary.main" : "color.slate_2",
                  bgcolor: isCalendarOpen
                    ? "background.main"
                    : "background.paper",
                  "&:hover": {
                    bgcolor: "background.main",
                    color: "primary.main",
                  },
                }}
              >
                <CalendarMonthOutlined sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Box sx={{ display: { xs: "none", sm: "contents" } }}>
              {comparisonAction}
            </Box>
          </Box>
        )}

        {canBeFiltered && filterKey === "leads" && (
          <Dialog
            open={isComparing}
            onClose={() => setIsComparing(false)}
            fullWidth
            maxWidth="lg"
            aria-labelledby={comparisonTitleId}
            slotProps={{
              paper: {
                id: comparisonId,
                sx: { borderRadius: 3 },
              },
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", pr: 1 }}>
              <DialogTitle id={comparisonTitleId} sx={{ flex: 1 }}>
                {t("dashboard.compare")}: {title}
              </DialogTitle>
              <IconButton
                aria-label={t("ui.close")}
                onClick={() => setIsComparing(false)}
              >
                <CloseOutlined />
              </IconButton>
            </Box>
            <DialogContent dividers>
              {isComparing && (
                <StatsComparison title={title} countLabelKey={countLabelKey} />
              )}
            </DialogContent>
          </Dialog>
        )}
      </Box>
      {comparisonAction && (
        <Box
          sx={{
            display: { xs: "block", sm: "none" },
            gridColumn: "1 / -1",
            order: 1,
            "& .MuiButton-root": {
              bgcolor: "background.paper",
              borderColor: "divider",
            },
          }}
        >
          {comparisonAction}
        </Box>
      )}
    </>
  );
};

const DashboardStats = ({ data }) => {
  const { t } = useTranslation();
  const showFactorings = window.APP_DATA?.features?.factoring !== false;
  const showTenders = window.APP_DATA?.features?.tender !== false;
  const [filters, setFilters] = useState(() => {
    const initial = {
      period: "month",
      from: dayjs().startOf("month").format("YYYY-MM-DD"),
      to: dayjs().format("YYYY-MM-DD"),
    };
    return { leads: { ...initial }, factorings: { ...initial } };
  });
  const getStats = useStatsStore((state) => state.getStats);
  const isLoading = useStatsStore((state) => state.isLoading);
  const error = useStatsStore((state) => state.error);

  useEffect(() => {
    const params = {};
    for (const [key, filter] of Object.entries(filters)) {
      if (key === "factorings" && !showFactorings) continue;
      if (filter.period === "custom") {
        if (!filter.from || !filter.to || filter.from > filter.to) return;
        params[key + "_period_from"] = filter.from;
        params[key + "_period_to"] = filter.to;
      } else {
        params[key + "_period"] = filter.period;
      }
    }
    getStats(params).catch(() => {});
  }, [filters, getStats, showFactorings]);

  if (!data) return null;

  const periodCards = [
    {
      title: t("dashboard.completed_leads"),
      detailsPath: getCompletedLeadsPath(filters.leads),
      filterKey: "leads",
      count: data.leads_period?.count ?? 0,
      countLabelKey: "dashboard.lead_count",
      currencies: data.leads_period?.currencies,
      valueKey: "price",
    },
    {
      title: t("dashboard.factoring_sales"),
      filterKey: "factorings",
      icon: AccountBalanceWalletOutlined,
      count: data.factorings_period?.count ?? 0,
      countLabelKey: "dashboard.sale_count",
      currencies: data.factorings_period?.currencies,
      valueKey: "sum",
    },
  ].filter((card) => card.filterKey !== "factorings" || showFactorings);

  const activeCards = [
    {
      id: "leads",
      featured: true,
      title: t("dashboard.active_leads"),
      detailsPath: buildStatusListPath("/active-leads", ACTIVE_LEAD_STATUS_OPTIONS.map((option) => option.value)),
      count: data.leads_active?.count ?? 0,
      countLabelKey: "dashboard.lead_count",
      currencies: data.leads_active?.currencies,
      valueKey: "price",
      emptyText: t("dashboard.no_data"),
    },
    {
      id: "auctions",
      title: t("dashboard.active_auctions"),
      detailsPath: buildStatusListPath("/tender-forwarders", ["active"]),
      icon: GavelOutlined,
      count: data.tenders_forwarder_active?.count ?? 0,
      countLabelKey: "dashboard.auction_count",
    },
    {
      id: "factorings",
      title: t("dashboard.active_factoring_sales"),
      icon: AccountBalanceWalletOutlined,
      count: data.factorings_active?.count ?? 0,
      countLabelKey: "dashboard.sale_count",
      currencies: data.factorings_active?.currencies,
      valueKey: "sum",
    },
  ].filter(
    (card) =>
      (card.id !== "auctions" || showTenders) &&
      (card.id !== "factorings" || showFactorings),
  );

  return (
    <Box>
      <StatsHeader />
      {error && (
        <Typography color="error">
          {t("dashboard.loading_error")}: {error}
        </Typography>
      )}

      <Box sx={{ mt: 1.5, overflowX: { xs: "visible", sm: "auto" }, pb: 0.5 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: `repeat(${periodCards.length}, minmax(0, 1fr))`,
              sm: `repeat(${periodCards.length + activeCards.length}, minmax(220px, 1fr))`,
            },
            gap: { xs: 1, sm: 1.25 },
            alignItems: "stretch",
          }}
        >
          <Typography
            sx={{
              gridColumn: { xs: "1 / -1", sm: `span ${periodCards.length}` },
              fontSize: 12,
              color: "color.slate_2",
              fontWeight: 600,
            }}
          >
            {t("dashboard.for_selected_period")}
          </Typography>

          <Typography
            sx={{
              gridColumn: { xs: "1 / -1", sm: `span ${activeCards.length}` },
              order: { xs: 2, sm: 0 },
              mt: { xs: 0.5, sm: 0 },
              fontSize: 12,
              color: "color.slate_2",
              fontWeight: 600,
            }}
          >
            {t("dashboard.active_section")}
          </Typography>
          {periodCards.map((card) => (
            <StatCard
              key={card.filterKey}
              {...card}
              canBeFiltered
              isLoading={isLoading}
              filter={filters[card.filterKey]}
              onFilterChange={(filter) =>
                setFilters((prev) => ({
                  ...prev,
                  [card.filterKey]: filter,
                }))
              }
            />
          ))}
          {activeCards.map((card) => (
            <StatCard key={card.id} {...card} isLoading={isLoading} />
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardStats;
