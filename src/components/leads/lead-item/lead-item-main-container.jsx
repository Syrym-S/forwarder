import LeadAvrSection from "../documents/lead-avr-section";
import CargoCard from "./lead-cargo-info";
import LeadMap from "../lead-map";
import LeadCustomerInfo from "./lead-customer-info";
import LeadRouteInfo from "./lead-route-info";
import LeadTransportationInfo from "./lead-transportation-info";
import Section from "./lead-detail-section";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import LeadCargoFilesContainer from "../lead-cargo-files-container";
import LeadDriverInfo from "./lead-driver-info";
import RateDriverModal from "../../drivers/rate-driver-modal";
import ConfirmModal from "../../../shared/ui/confirm-modal";

import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { uploadLeadFileApi } from "../../../app/store/leads/api";
import { useLeadsStore } from "../../../app/store/leads/leads-store";
import { LeadDocumentsSection } from "../documents/LeadDocumentsSection";
import { IN_PROGRESS_STATUSES, STATUS } from "../../../shared/const/tenders";
import { useParams } from "react-router-dom";
import { Alert, Box, Button, Snackbar } from "@mui/material";
import { rateDriverApi } from "../../../app/store/drivers/api";
import { useNotificationsStore } from "../../../app/store/notifications/noti-store";
import { parserNotificationType } from "../../../shared/helpers/notifications/parse-notification-type";
import { NOTIFICATION_TYPE } from "../../../shared/const/notification-types";
import { useProfileStore } from "../../../app/store/profile/profile-store";

const LeadItemMainContainer = ({
  leadData,
  documentError,
  setDocumentError,
}) => {
  const { t } = useTranslation();
  const { id } = useParams();

  const [isRefreshingAvr, setIsRefreshingAvr] = useState(false);
  const [ratingLead, setRatingLead] = useState(null);
  const [deliveryError, setDeliveryError] = useState(null);
  const [isEarlyFinishModalOpen, setIsEarlyFinishModalOpen] = useState(false);
  const [ratingNotice, setRatingNotice] = useState(null);
  const [isDocumentUploading, setIsDocumentUploading] = useState(false);
  const [deletingDocumentIds, setDeletingDocumentIds] = useState([]);

  const profileData = useProfileStore((state) => state.profileData);
  const getProfileData = useProfileStore((state) => state.getProfileData);

  const files = useLeadsStore((state) => state.files);
  const driverAvrDocument = useLeadsStore((state) => state.driverAvrDocument);
  const customerAvrDocument = useLeadsStore(
    (state) => state.customerAvrDocument,
  );
  const getLeadFiles = useLeadsStore((state) => state.getLeadFiles);
  const getLeadItem = useLeadsStore((state) => state.getLeadItem);
  const deleteLeadFile = useLeadsStore((state) => state.deleteLeadFile);
  const isConfirmLoading = useLeadsStore((state) => state.isConfirmLoading);
  const confirmLeadDelivery = useLeadsStore(
    (state) => state.confirmLeadDelivery,
  );
  const generateAvrDocument = useLeadsStore(
    (state) => state.generateAvrDocument,
  );
  const isGenerateAvrLoading = useLeadsStore(
    (state) => state.isGenerateAvrLoading,
  );
  const isAvrLoading = useLeadsStore((state) => state.isAvrLoading);
  const isSignAvrLoading = useLeadsStore((state) => state.isSignAvrLoading);
  const signDriverAvrDocument = useLeadsStore(
    (state) => state.signDriverAvrDocument,
  );
  const getDriverAvrDocument = useLeadsStore(
    (state) => state.getDriverAvrDocument,
  );
  const signCustomerAvrDocument = useLeadsStore(
    (state) => state.signCustomerAvrDocument,
  );
  const getCustomerAvrDocument = useLeadsStore(
    (state) => state.getCustomerAvrDocument,
  );
  const error = useLeadsStore((state) => state.error);

  const newNotification = useNotificationsStore(
    (state) => state.newNotification,
  );

  const { notification_type } = parserNotificationType(newNotification?.type);

  const previousLead = useRef({ id: leadData?.id, status: leadData?.status });

  const features = window.APP_DATA?.features || {};
  const isMustSignDocument =
    features.sign_provider_aitu || features.sign_provider_ncanode;
  const isDriverAvrEnabled = features.avr_df !== false;
  const isCustomerAvrEnabled = features.avr_fc !== false;
  const isAvrEnabled = isDriverAvrEnabled || isCustomerAvrEnabled;
  const leadPoints = [
    leadData?.from_location,
    ...(leadData?.waypoints || []),
    leadData?.to_location,
  ];
  const cargosCount = leadData?.cargos?.length;
  const isAllPassed = leadPoints.every((item) => item?.is_passed);
  const canCompleteTrip =
    isAllPassed && leadData?.status === STATUS.verification_unloading;
  const canFinishEarly =
    profileData?.can_finished_early === true &&
    IN_PROGRESS_STATUSES.includes(leadData?.status) &&
    !isAllPassed;

  const from = {
    lat: leadData?.from_location?.lat,
    lon: leadData?.from_location?.lon,
  };
  const to = {
    lat: leadData?.to_location?.lat,
    lon: leadData?.to_location?.lon,
  };
  const waypoints = leadData?.waypoints?.map((waypoint) => {
    return {
      lat: waypoint.lat,
      lon: waypoint.lon,
    };
  });
  const leadAvrDF = leadData?.avr_df;
  const leadAvrFC = leadData?.avr_fc;

  async function reloadLeadDocuments(leadId) {
    await getLeadFiles(leadId);
  }

  async function handleAddDocument({ file }) {
    if (!id || !file) return;

    try {
      setIsDocumentUploading(true);
      setDocumentError("");

      await uploadLeadFileApi(id, {
        file,
        name: file.name,
        context: file.context,
      });

      await reloadLeadDocuments(id);
    } catch (error) {
      setDocumentError(
        error.response?.data?.message ||
          error.message ||
          t("ui.document_upload_failed"),
      );
    } finally {
      setIsDocumentUploading(false);
    }
  }

  const handleDeleteFileFromDB = async (lead_id, file_path, documentId) => {
    if (deletingDocumentIds.includes(documentId)) return;

    setDeletingDocumentIds((ids) => [...ids, documentId]);
    try {
      await deleteLeadFile(lead_id, file_path);
      await getLeadFiles(lead_id);
    } finally {
      setDeletingDocumentIds((ids) => ids.filter((id) => id !== documentId));
    }
  };

  const handleConfirmDelivery = async () => {
    if (isConfirmLoading) return;
    setDeliveryError(null);
    try {
      await confirmLeadDelivery(id);
      await getLeadItem(id);
    } catch (e) {
      setDeliveryError(
        e.response?.data?.message || t("ui.complete_trip_failed"),
      );
    } finally {
      setIsEarlyFinishModalOpen(false);
    }
  };

  const handleConfirmEarlyFinish = () => {
    if (!canFinishEarly) return;
    return handleConfirmDelivery();
  };

  const handleCloseRating = () => {
    setRatingLead(null);
    getLeadItem(id);
  };

  const handleRateDriver = async (payload) => {
    const response = await rateDriverApi(ratingLead.id, payload);
    setRatingNotice(response.data.message || t("ui.rating_saved"));
  };

  const handleRefreshAvr = async () => {
    setIsRefreshingAvr(true);
    try {
      await Promise.all([
        getLeadItem(id),
        ...(isDriverAvrEnabled ? [getDriverAvrDocument(id)] : []),
        ...(isCustomerAvrEnabled ? [getCustomerAvrDocument(id)] : []),
      ]);
    } finally {
      setIsRefreshingAvr(false);
    }
  };

  const handleGenerateAvrDocument = async () => {
    if (!isAvrEnabled) return;
    await generateAvrDocument(id);
    if (isDriverAvrEnabled && !leadAvrDF) {
      await getDriverAvrDocument(id);
    } else if (isCustomerAvrEnabled) {
      await getCustomerAvrDocument(id);
    }
  };

  const handleSignDriverAvrDocument = async () => {
    const response = await signDriverAvrDocument(id);
    const link = response?.data?.sign_url;

    if (link) window.open(link, "_blank", "noopener,noreferrer");
  };

  const handleSignCustomerAvrDocument = async () => {
    const response = await signCustomerAvrDocument(id);
    const link = response?.data?.sign_url;

    if (link) window.open(link, "_blank", "noopener,noreferrer");
  };

  useEffect(() => {
    const previous = previousLead.current;
    previousLead.current = { id: leadData?.id, status: leadData?.status };

    if (
      String(leadData?.id) === String(id) &&
      previous.id === leadData?.id &&
      previous.status !== STATUS.finished &&
      leadData?.status === STATUS.finished &&
      leadData?.driver?.id
    ) {
      setRatingLead({ id, driver: leadData.driver });
    }
  }, [id, leadData]);

  useEffect(() => {
    if (leadData?.status !== STATUS.sign_avr) return;

    let isRefreshing = false;
    const refreshStatus = async () => {
      if (document.visibilityState === "hidden" || isRefreshing) return;
      isRefreshing = true;
      try {
        await getLeadItem(id);
      } finally {
        isRefreshing = false;
      }
    };
    const interval = window.setInterval(refreshStatus, 10000);
    window.addEventListener("focus", refreshStatus);
    document.addEventListener("visibilitychange", refreshStatus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refreshStatus);
      document.removeEventListener("visibilitychange", refreshStatus);
    };
  }, [id, leadData?.status, getLeadItem]);

  useEffect(() => {
    if (
      leadData.status === STATUS.sign_avr ||
      leadData.status === STATUS.finished
    ) {
      if (isDriverAvrEnabled) getDriverAvrDocument(id);
      if (isCustomerAvrEnabled) getCustomerAvrDocument(id);
    }
  }, [
    id,
    leadData.status,
    isDriverAvrEnabled,
    isCustomerAvrEnabled,
    getDriverAvrDocument,
    getCustomerAvrDocument,
  ]);

  useEffect(() => {
    if (notification_type === NOTIFICATION_TYPE.shipping) {
      getLeadItem(id);
    }
  }, [newNotification]);

  useEffect(() => {
    getProfileData();
  }, [getProfileData]);

  return (
    <>
      <ConfirmModal
        open={isEarlyFinishModalOpen && canFinishEarly}
        title={t("ui.complete_trip_early")}
        description={t("ui.complete_trip_early_confirmation")}
        onConfirm={handleConfirmEarlyFinish}
        onCancel={() => {
          if (!isConfirmLoading) setIsEarlyFinishModalOpen(false);
        }}
        isLoading={isConfirmLoading}
      />

      {ratingLead?.id === id && (
        <RateDriverModal
          driver={ratingLead.driver}
          onClose={handleCloseRating}
          onConfirm={handleRateDriver}
        />
      )}

      <Snackbar
        open={!!ratingNotice}
        autoHideDuration={4000}
        onClose={() => setRatingNotice(null)}
      >
        <Alert severity="success" onClose={() => setRatingNotice(null)}>
          {ratingNotice}
        </Alert>
      </Snackbar>

      {deliveryError && <Alert severity="error">{deliveryError}</Alert>}

      <Box
        className="lead-detail-map"
        sx={(theme) => ({
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
          overflow: "hidden",
          my: 1,
          [theme.breakpoints.down("sm")]: {
            ".lead-details-page &": {
              "--lead-detail-map-height": "clamp(220px, 34dvh, 280px)",
              margin: "0 0 12px",
              borderRadius: "18px",
            },
          },
        })}
      >
        <LeadMap
          waypoints={waypoints}
          from={from}
          to={to}
          id={id}
          leadData={leadData}
        />
      </Box>

      {isAvrEnabled &&
        isMustSignDocument &&
        (leadData.status === STATUS.sign_avr ||
          leadData.status === STATUS.finished) && (
          <LeadAvrSection
            driverEnabled={isDriverAvrEnabled}
            customerEnabled={isCustomerAvrEnabled}
            driverDocument={driverAvrDocument}
            customerDocument={customerAvrDocument}
            driverSigned={Boolean(leadAvrDF)}
            customerSigned={Boolean(leadAvrFC)}
            readOnly={leadData.status === STATUS.finished}
            isLoading={isAvrLoading || isRefreshingAvr}
            isGenerating={isGenerateAvrLoading}
            isSigning={isSignAvrLoading}
            error={error}
            onRefresh={handleRefreshAvr}
            onGenerate={handleGenerateAvrDocument}
            onSignDriver={handleSignDriverAvrDocument}
            onSignCustomer={handleSignCustomerAvrDocument}
          />
        )}

      {(canCompleteTrip || canFinishEarly) && (
        <Section
          title={t("ui.complete_trip")}
          icon={<DescriptionOutlinedIcon color="primary" />}
        >
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {canCompleteTrip && (
              <Button
                color="error"
                variant="outlined"
                disabled={isConfirmLoading}
                onClick={handleConfirmDelivery}
              >
                {isConfirmLoading
                  ? t("ui.completing_trip")
                  : t("ui.complete_trip")}
              </Button>
            )}
            {canFinishEarly && (
              <Button
                color="error"
                variant="outlined"
                disabled={isConfirmLoading}
                onClick={() => {
                  setDeliveryError(null);
                  setIsEarlyFinishModalOpen(true);
                }}
              >
                {t("ui.complete_trip_early")}
              </Button>
            )}
          </Box>
        </Section>
      )}

      <LeadRouteInfo leadData={leadData} />

      <LeadTransportationInfo leadData={leadData} />

      <Box
        className="lead-detail-participants"
        sx={(theme) => ({
          minHeight: "250px",
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            xl: "repeat(2, minmax(0, 1fr))",
          },
          gap: 2,
          alignItems: "stretch",
          [theme.breakpoints.down("sm")]: {
            ".lead-details-page &": {
              minHeight: "0",
              gap: "0",
              "& > .lead-detail-section": {
                display: "flex",
                flexDirection: "column",
              },
              "& > .lead-detail-section > .MuiButton-root": {
                order: "1",
                alignSelf: "flex-start",
                minHeight: "36px",
                marginTop: "10px",
              },
            },
          },
        })}
      >
        <LeadCustomerInfo leadData={leadData} canDetach />

        <LeadDriverInfo
          leadData={leadData}
          canDetach
          setRatingLead={setRatingLead}
        />
      </Box>

      <Section
        title={t("ui.cargo")}
        icon={<LocalShippingOutlinedIcon color="primary" />}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: 2,
          }}
        >
          {leadData?.cargos?.map((cargo, index) => (
            <CargoCard
              key={cargo.id || index}
              cargosCount={cargosCount}
              cargo={cargo}
              lead={leadData}
              index={index}
              isLeadsPage
            />
          ))}
        </Box>
      </Section>

      <LeadCargoFilesContainer
        pass_verify={leadData?.pass_verify === true}
        cargoActions={leadData?.cargo_actions}
      />

      <Section
        title={t("ui.documents")}
        icon={<DescriptionOutlinedIcon color="primary" />}
      >
        <LeadDocumentsSection
          leadStatus={leadData?.status}
          documents={[...files].reverse()}
          onAddDocument={handleAddDocument}
          onDeleteDocument={handleDeleteFileFromDB}
          isUploading={isDocumentUploading}
          uploadError={documentError}
          deletingDocumentIds={deletingDocumentIds}
        />
      </Section>
    </>
  );
};

export default LeadItemMainContainer;
