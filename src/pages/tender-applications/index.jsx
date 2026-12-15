import { useCachedSearch } from "../../shared/hooks/use-cached-search.js";
import { useTranslation } from "react-i18next";
import FormInput from "../../shared/ui/input/form-input";
import PrimaryButton from "../../shared/ui/button/primary-button";
import RootLayout from "../../components/layout/root-layout";
import ApplicationsTenderCard from "../../components/tenders/applications-tender-card";
import ViewTabs from "../../shared/ui/view-tabs";
import ApplicationsTenderTable from "../../components/tenders/applications-tender-table";
import HistoryOutlined from "@mui/icons-material/HistoryOutlined";
import DataContainer from "../../shared/ui/data-container";
import TableSkeleton from "../../shared/ui/table-skeleton";
import CardListSkeleton from "../../shared/ui/card-list-skeleton";
import { useEffect, useState } from "react";
import { Alert, Box, Pagination, Typography } from "@mui/material";
import { useTendersStore } from "../../app/store/tenders/tender-store";
import { VIEWS } from "../../shared/const/leads";
import { useNotificationsStore } from "../../app/store/notifications/noti-store";
import { NOTIFICATION_TYPE } from "../../shared/const/notification-types";
import { parserNotificationType } from "../../shared/helpers/notifications/parse-notification-type";
import { useNavigate } from "react-router-dom";
import { useStatusUrlFilter } from "../../shared/hooks/use-status-url-filter.js";
import { TENDER_STATUS_OPTIONS } from "../../shared/const/tenders";
import CustomSelect from "../../shared/ui/input/custom-select";

const TenderApplications = () => {
  const { t } = useTranslation();
  const [view, setView] = useState(VIEWS.table);
  // const [page, setPage] = useState(1);
  const { statuses, setStatuses, page, setPage } = useStatusUrlFilter(
    TENDER_STATUS_OPTIONS,
  );
  const status = statuses[0];
  const [inputValue, setInputValue] = useCachedSearch("customer-tenders-search");

  const navigate = useNavigate();
  const [refresh, setRefresh] = useState(0);

  const customerTenders = useTendersStore((state) => state.customerTenders);
  const clearCurrentTender = useTendersStore(
    (state) => state.clearCurrentTender,
  );
  const getCustomerTenders = useTendersStore(
    (state) => state.getCustomerTenders,
  );
  const isLoading = useTendersStore((state) => state.isLoading);

  const customerCount = useTendersStore((state) => state.customerCount);
  const customerPerPage = useTendersStore((state) => state.customerPerPage);

  const PAGE_COUNT = Math.ceil(customerCount / customerPerPage);
  const isCardsView = view === VIEWS.cards;

  const handlePageChange = (_, value) => {
    setPage(value);
  };

  useEffect(() => {
    clearCurrentTender();
  }, [clearCurrentTender]);

  useEffect(() => {
    return useNotificationsStore.subscribe((state, previous) => {
      if (state.newNotification === previous.newNotification) return;
      const { notification_type } = parserNotificationType(
        state.newNotification?.type || "",
      );
      if (notification_type === NOTIFICATION_TYPE.tender) {
        setRefresh((value) => value + 1);
      }
    });
  }, []);

  const isTenderEmpty = customerTenders.length === 0;

  const handleNavigateToTenderHistory = () => {
    navigate("/tenders-history");
  };

  useEffect(() => {
    const value = inputValue.trim();
    if (value && value.length < 2) return;

    const timer = setTimeout(
      () => {
        getCustomerTenders({
          page,
          ...(status ? { status } : {}),
          ...(value ? { q: value } : {}),
        });
      },
      value ? 1000 : 0,
    );

    return () => clearTimeout(timer);
  }, [page, status, inputValue, getCustomerTenders, refresh]);

  return (
    <RootLayout withoutDataCheck>
      <Box>
        <Typography
          sx={{
            fontWeight: 600,
            fontSize: "1.5rem",
            сolor: "font_color.heading",
          }}
        >
          {t("ui.auction_requests")}
        </Typography>

        <Typography color="text.secondary" fontSize={14}>
          {t("ui.customer_auctions_for_forwarders")}
        </Typography>
      </Box>

      <Box
        sx={{
          mb: 1,
          mx: "auto",
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          justifyContent: "space-between",
          width: {
            xs: "100%",
            sm: isCardsView ? "60%" : "100%",
          },
        }}
      >
        <ViewTabs
          view={view}
          setView={setView}
          withoutKanban
          withoutDataAdd
          sx={{
            width: { xs: "100%", sm: "auto" },
            flex: { sm: 1 },
            minWidth: 0,
            mx: 0,
            gap: 2,
          }}
        />

        <PrimaryButton
          text={t("ui.participation_history")}
          aria-label={t("ui.auction_participation_history")}
          variant="outlined"
          size="medium"
          startIcon={<HistoryOutlined />}
          onClick={handleNavigateToTenderHistory}
          sx={{
            minHeight: 40,
            px: 2,
            fontWeight: 500,
            flexShrink: 0,
            width: { xs: "100%", sm: "auto" },
          }}
        />

        <CustomSelect
          id="customer-tenders-status"
          label={t("ui.status")}
          value={status ?? ""}
          options={[
            { value: "", label: t("ui.all_statuses") },
            ...TENDER_STATUS_OPTIONS.map((option) => ({
              ...option,
              label: t(option.label),
            })),
          ]}
          onChange={(event) =>
            setStatuses(event.target.value ? [event.target.value] : [])
          }
          slotProps={{
            inputLabel: { shrink: true },
            select: { displayEmpty: true },
          }}
          sx={{ width: { xs: "100%", sm: 220 }, minWidth: 0 }}
        />

        <FormInput
          id="customer-tenders-search"
          type="search"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setPage(1);
          }}
          label={t("ui.search_auction")}
          fullWidth
          size="small"
          sx={{
            width: { xs: "100%", sm: 300 },
            maxWidth: { sm: 300 },
            minWidth: 0,
            flexShrink: 1,
            ml: { sm: "auto" },
            my: 1,
          }}
        />
      </Box>

      <DataContainer
        isLoading={isLoading}
        loadingFallback={isCardsView ? <CardListSkeleton /> : <TableSkeleton />}
      >
        {isTenderEmpty && (
          <Alert
            severity="info"
            sx={{
              mx: "auto",
              width: {
                xs: "100%",
                sm: isCardsView ? "60%" : "100%",
              },
            }}
          >
            {t("ui.no_auctions_available")}
          </Alert>
        )}

        {isCardsView && !isTenderEmpty && (
          <Box
            sx={{
              width: {
                xs: "100%",
                sm: "60%",
              },
              mx: "auto",
              display: "grid",
              gap: 5,
              my: "10px",
              gridTemplateColumns: {
                xs: "1fr",
              },
            }}
          >
            {customerTenders.map((tender) => (
              <ApplicationsTenderCard key={tender.id} tender={tender} />
            ))}
          </Box>
        )}

        {!isCardsView && !isTenderEmpty && (
          <ApplicationsTenderTable tenders={customerTenders} />
        )}

        {!isTenderEmpty && (
          <Pagination
            page={page}
            count={PAGE_COUNT}
            color="primary"
            shape="rounded"
            sx={{
              mx: "auto",
              my: 5,
              width: "fit-content",
            }}
            onChange={handlePageChange}
          />
        )}
      </DataContainer>
    </RootLayout>
  );
};

export default TenderApplications;
