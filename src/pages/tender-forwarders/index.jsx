import { useTranslation } from "react-i18next";
import RootLayout from "../../components/layout/root-layout";
import TenderForm from "../../features/tenders/tender-form";
import ForwardersTenderCard from "../../components/tenders/forwarders-tender-card";
import ViewTabs from "../../shared/ui/view-tabs";
import ForwardersTenderTable from "../../components/tenders/forwarders-tender-table";
import EmptyListUi from "../../shared/ui/common/empty-list-ui";
import DataContainer from "../../shared/ui/data-container";
import TableSkeleton from "../../shared/ui/table-skeleton";
import CardListSkeleton from "../../shared/ui/card-list-skeleton";
import { useEffect, useState } from "react";
import { Box, Pagination, Typography } from "@mui/material";
import FormInput from "../../shared/ui/input/form-input";
import { useTendersStore } from "../../app/store/tenders/tender-store";
import { VIEWS } from "../../shared/const/leads";
import { getDefaultListView } from "../../shared/helpers/get-default-list-view.js";

const defaultValues = {
  lead: null,
  public_date_time: "",
  end_date_time: "",
  type: "shipper",
  publication_type: "",
  max_participants: null,
};

const TenderForwarders = () => {
  const { t } = useTranslation();
  const [view, setView] = useState(getDefaultListView);
  const [openForm, setOpenForm] = useState(false);
  const [page, setPage] = useState(1);
  const [inputValue, setInputValue] = useState("");

  const tenders = useTendersStore((state) => state.tenders);
  const getTenders = useTendersStore((state) => state.getTenders);
  const isLoading = useTendersStore((state) => state.isLoading);
  const count = useTendersStore((state) => state.count);
  const perPage = useTendersStore((state) => state.perPage);
  const clearCurrentTender = useTendersStore(
    (state) => state.clearCurrentTender,
  );

  const PAGE_COUNT = Math.ceil(count / perPage);
  const isTendersEmpty = tenders?.length === 0;
  const isCardsView = view === VIEWS.cards;

  const handlePageChange = (_, value) => {
    setPage(value);
  };

  const handleOpenForm = () => {
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    setOpenForm(false);
  };



  useEffect(() => {
    clearCurrentTender();
  }, [clearCurrentTender]);

  useEffect(() => {
    const value = inputValue.trim();
    if (value && value.length < 2) return;

    const timer = setTimeout(() => {
      getTenders({ page, ...(value ? { q: value } : {}) });
    }, value ? 1000 : 0);

    return () => clearTimeout(timer);
  }, [page, inputValue, getTenders]);

  return (
    <RootLayout withoutDataCheck>
      <Box>
        <Typography
          sx={{
            fontWeight: 600,
            fontSize: "1.5rem",
            сolor: "font_color.heading",
          }}
        >{t("ui.carrier_auctions")}</Typography>

        <Typography color="text.secondary" fontSize={14}>{t("ui.your_driver_auctions_description")}</Typography>
      </Box>
      <Box>
        <Box
          sx={{
            mx: "auto",
            display: "flex",
            alignItems: "center",
            gap: 1,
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
            handleOpenForm={handleOpenForm}
          sx={{ width: { xs: "100%", sm: "auto" }, flex: { sm: 1 }, minWidth: 0, mx: 0, gap: 2 }}
        />

          <FormInput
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

        {openForm && (
          <TenderForm
            defaultValues={defaultValues}
            openForm={openForm}
            handleCloseForm={handleCloseForm}
          />
        )}

        <DataContainer
          isLoading={isLoading}
          loadingFallback={isCardsView ? <CardListSkeleton /> : <TableSkeleton />}
        >
          {isCardsView && (
            <Box
              sx={{
                mx: "auto",
                width: {
                  xs: "100%",
                  sm: "60%",
                },
                alignItems: "center",
                display: "grid",
                gap: 5,
                my: "10px",
                gridTemplateColumns: "1fr",
              }}
            >
              {isTendersEmpty ? (
                <EmptyListUi text={t("ui.add_auction_empty_hint_2")} />
              ) : (
                tenders.map((tender) => (
                  <ForwardersTenderCard key={tender.id} tender={tender} />
                ))
              )}
            </Box>
          )}

          {!isCardsView && <ForwardersTenderTable tenders={tenders} />}

          {!isTendersEmpty && (
            <Pagination
              sx={{
                my: 5,
                mx: "auto",
                width: "fit-content",
              }}
              page={page}
              color="primary"
              shape="rounded"
              count={PAGE_COUNT}
              onChange={handlePageChange}
            />
          )}
        </DataContainer>
      </Box>
    </RootLayout>
  );
};

export default TenderForwarders;
