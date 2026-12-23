import appI18n from "../../i18n/index.js";
import Tooltip from "../../shared/ui/action-tooltip";
import RootLayout from "../../components/layout/root-layout";
import AddLeadForm from "../../features/leads/add-lead-form";
import LeadHeading from "../../components/leads/lead-item/lead-heading";
import LeadDetailsSkeleton from "../../components/leads/skeleton/lead-details-skeleton";
import ShareModal from "../../components/leads/lead-item/share-modal";
import LeadItemMainContainer from "../../components/leads/lead-item/lead-item-main-container";
import ChatFirstVertion from "../../components/chat/chat-first-vertion";
import ShareLeadLinkBlock from "../../components/leads/lead-item/share-lead-link-block";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import IosShareOutlinedIcon from "@mui/icons-material/IosShareOutlined";
import ConfirmModal from "../../shared/ui/confirm-modal";
import WarningModal from "../../components/leads/lead-item/warning-modal";
import DoNotDisturbOnOutlinedIcon from "@mui/icons-material/DoNotDisturbOnOutlined";
import InfoItem from "../../shared/ui/info-item";

import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, IconButton, Tab, Tabs } from "@mui/material";
import { useFormDefaultValues } from "../../shared/hooks/leads/use-form-default-values";
import { useLeadsStore } from "../../app/store/leads/leads-store";
import { LEAD_TABS } from "../../shared/const/leads";
import { isDraftLead } from "../../shared/lib/lead-draft";
import {
  FINISHED_LEAD_STATUSES,
  IN_PROGRESS_STATUSES,
  STATUS,
} from "../../shared/const/tenders";

const LeadItem = () => {
  const { t } = useTranslation();
  const { id } = useParams();

  const [currentTab, setCurrentTab] = useState(LEAD_TABS.lead_details);
  const [openShareModal, setOpenShareModal] = useState(false);
  const [openWarningModal, setOpenWarningModal] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openFinishEmergency, setOpenFinishEmergency] = useState(false);
  const [documentError, setDocumentError] = useState("");
  const [shareUrl, setShareUrl] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [emergencyComment, setEmergencyComment] = useState("");

  const leadData = useLeadsStore((state) => state.currentLead);
  const isDraft = isDraftLead(leadData);
  const files = useLeadsStore((state) => state.files);
  const showEmergencyButton = IN_PROGRESS_STATUSES.includes(leadData?.status);
  const defaultValues = useFormDefaultValues(leadData, files);
  const isActive = !FINISHED_LEAD_STATUSES.includes(leadData?.status);
  const getLeadFiles = useLeadsStore((state) => state.getLeadFiles);
  const getLeadItem = useLeadsStore((state) => state.getLeadItem);
  const sendEmergencySituation = useLeadsStore(
    (state) => state.sendEmergencySituation,
  );
  const finishEmergencySituation = useLeadsStore(
    (state) => state.finishEmergencySituation,
  );
  const isSentEmergencyLoading = useLeadsStore(
    (state) => state.isSentEmergencyLoading,
  );
  const isFinishEmergencyLoading = useLeadsStore(
    (state) => state.isFinishEmergencyLoading,
  );

  const openEditForm = () => {
    setOpenEdit(true);
  };

  const handleOpenShareModal = () => {
    setOpenShareModal(true);
  };

  const handleCloseShareModal = () => {
    setOpenShareModal(false);
  };

  const handleOpenWarningModal = () => {
    setOpenWarningModal(true);
  };

  const handleCloseWarningModal = () => {
    setOpenWarningModal(false);
  };

  const handleOpenFinishEmergencyModal = () => {
    setOpenFinishEmergency(true);
  };

  const handleCloseFinishEmergencyModal = () => {
    setOpenFinishEmergency(false);
  };

  const handleSendEmergencySituation = async () => {
    await sendEmergencySituation(id, {
      emergency_situation_comment: emergencyComment,
    });
    handleCloseWarningModal();
    setConfirm(false);

    await getLeadItem(id);
  };

  const handleFinishEmergencySituation = async () => {
    await finishEmergencySituation(id);
    handleCloseFinishEmergencyModal();

    await getLeadItem(id);
  };

  useEffect(() => {
    let isCancelled = false;

    async function loadDocuments() {
      if (!id) {
        return;
      }

      try {
        setDocumentError("");

        await getLeadFiles(id);
      } catch (error) {
        if (!isCancelled) {
          setDocumentError(
            error.response?.data?.message ||
              error.message ||
              appI18n.t("ui.documents_load_failed"),
          );
        }
      }
    }

    getLeadItem(id);
    loadDocuments();

    return () => {
      isCancelled = true;
    };
  }, [id]);

  if (!leadData)
    return (
      <Box
        component={RootLayout}
        withoutDataCheck
        className="lead-details-page"
        sx={(theme) => ({
          [theme.breakpoints.down("sm")]: {
            "&.MuiBox-root": {
              padding: "12px",
              paddingBottom: "calc(16px + env(safe-area-inset-bottom, 0px))",
            },
            "& > .MuiBox-root:first-of-type": {
              marginBottom: "12px",
            },
          },
        })}
      >
        <LeadDetailsSkeleton />
      </Box>
    );

  return (
    <Box
      component={RootLayout}
      data={leadData}
      className="lead-details-page"
      sx={(theme) => ({
        [theme.breakpoints.down("sm")]: {
          "&.MuiBox-root": {
            padding: "12px",
            paddingBottom: "calc(16px + env(safe-area-inset-bottom, 0px))",
          },
          "& > .MuiBox-root:first-of-type": {
            marginBottom: "12px",
          },
        },
      })}
    >
      <Box
        sx={{
          maxWidth: 1440,
          width: "100%",
          minWidth: 0,
          mx: "auto",
        }}
      >
        <LeadHeading leadData={leadData} openEditForm={openEditForm} />

        {openEdit && (
          <AddLeadForm
            editingItemId={id}
            openForm={openEdit}
            setOpenForm={setOpenEdit}
            initialValues={defaultValues}
            isEdit
          />
        )}

        <Box
          sx={(theme) => ({
            p: 1,
            gap: 1.5,
            borderBottom: isDraft ? "none" : "1px solid",
            borderColor: "divider",
            boxSizing: "border-box",
            width: "100%",
            display: "flex",
            flexDirection: {
              xs: "column",
              md: "row",
            },
            justifyContent: "space-between",
            alignItems: {
              xs: "start",
              md: "center",
            },
            [theme.breakpoints.down("sm")]: {
              ".lead-details-page &": {
                flexDirection: "row",
                alignItems: "center",
                gap: "6px",
                padding: "5px",
                marginBottom: "12px",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                background: "#fff",
                "& > .MuiTabs-root": {
                  flex: "1",
                  minWidth: "0",
                  minHeight: "40px",
                },
                "& .MuiTab-root": {
                  minHeight: "40px",
                  padding: "8px 10px",
                  fontSize: "12px",
                  borderRadius: "10px",
                  whiteSpace: "nowrap",
                },
                "& .MuiTabs-scrollButtons": {
                  display: "inline-flex",
                  width: "22px",
                },
              },
            },
          })}
        >
          <Tabs
            value={currentTab}
            onChange={(_, newValue) => {
              setCurrentTab(newValue);
            }}
            variant="scrollable"
            scrollButtons="auto"
            aria-label={t("ui.switch_sections")}
            sx={{
              alignSelf: {
                xs: "stretch",
                sm: "auto",
              },
              minWidth: 0,
              maxWidth: "100%",
              "& .MuiTabs-indicator": { display: "none" },
              "& .MuiTab-root.Mui-selected": { bgcolor: "background.main" },
              "& .MuiTab-root": {
                minHeight: 40,
                borderRadius: 2,
                fontSize: 13,
                fontWeight: 600,
                px: 1.5,
                minWidth: 40,
                textTransform: "none",
              },
            }}
          >
            <Tab value={LEAD_TABS.lead_details} label={t("ui.lead_details")} />

            <Tab
              value={LEAD_TABS.customer_chat}
              disabled={isDraft || !leadData.customer?.company_name}
              label={t("ui.customer_chat")}
            />

            <Tab
              value={LEAD_TABS.driver_chat}
              disabled={isDraft || !leadData.driver?.person_fio}
              label={t("ui.driver_chat")}
            />

            <Tab
              value={LEAD_TABS.factor_chat}
              label={t("ui.factor_chat")}
              disabled={isActive || !leadData.factor_id}
            />
          </Tabs>

          <Box
            className="lead-details-actions"
            sx={(theme) => ({
              display: "flex",
              gap: 1,
              [theme.breakpoints.down("sm")]: {
                ".lead-details-page &": {
                  flexShrink: "0",
                  gap: "4px",
                  paddingInlineStart: "4px",
                  borderInlineStart: "1px solid #e2e8f0",
                },
              },
            })}
          >
            {showEmergencyButton && (
              <Tooltip title={t("ui.report_emergency")} arrow>
                <IconButton
                  aria-label={t("ui.report_emergency")}
                  color="error"
                  onClick={handleOpenWarningModal}
                  sx={{
                    height: 40,
                    width: 40,
                    p: 1,
                    borderRadius: 2,
                    bgcolor: "background.default",
                  }}
                >
                  <WarningAmberRoundedIcon
                    sx={{
                      fontSize: 22,
                    }}
                  />
                </IconButton>
              </Tooltip>
            )}

            {leadData.status === STATUS.emergency_situation && (
              <Tooltip title={t("ui.close_emergency")} arrow>
                <IconButton
                  aria-label={t("ui.close_emergency")}
                  color="error"
                  onClick={handleOpenFinishEmergencyModal}
                  sx={{
                    height: 40,
                    width: 40,
                    p: 1,
                    borderRadius: 2,
                    bgcolor: "background.default",
                  }}
                >
                  <DoNotDisturbOnOutlinedIcon
                    sx={{
                      fontSize: 22,
                    }}
                  />
                </IconButton>
              </Tooltip>
            )}

            {!isDraft && (
              <Tooltip title={t("ui.share_lead")} arrow>
                <IconButton
                  aria-label={t("ui.share_lead")}
                  color="primary"
                  onClick={handleOpenShareModal}
                  sx={{
                    height: 40,
                    width: 40,
                    p: 1,
                    borderRadius: 2,
                    bgcolor: "background.default",
                  }}
                >
                  <IosShareOutlinedIcon
                    sx={{
                      fontSize: 22,
                    }}
                  />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Box>

        <Box
          className="lead-details-emergency"
          sx={(theme) => ({
            py: 1,
            width: {
              xs: "100%",
              sm: "50%",
            },
            [theme.breakpoints.down("sm")]: {
              ".lead-details-page &": {
                "&:empty": {
                  display: "none",
                },
              },
            },
          })}
        >
          {leadData.emergency_situation_comment && (
            <InfoItem
              color="error"
              label={t("ui.emergency_comment")}
              value={leadData.emergency_situation_comment}
            />
          )}
        </Box>

        {!isDraft && openShareModal && (
          <ShareModal
            leadId={id}
            openShareModal={openShareModal}
            handleCloseShareModal={handleCloseShareModal}
            setShareUrl={setShareUrl}
          />
        )}

        {!isDraft && shareUrl && (
          <ShareLeadLinkBlock
            open={shareUrl}
            link={shareUrl.url}
            expiresAt={shareUrl.expires_at}
            onClose={() => setShareUrl(null)}
          />
        )}

        {openWarningModal && (
          <WarningModal
            openWarningModal={openWarningModal}
            handleCloseShareModal={handleCloseWarningModal}
            setConfirm={setConfirm}
            comment={emergencyComment}
            setComment={setEmergencyComment}
          />
        )}

        {confirm && (
          <ConfirmModal
            warning
            open={confirm}
            title={t("ui.attention")}
            description={t("ui.report_emergency_confirmation")}
            onCancel={() => setConfirm(false)}
            onConfirm={handleSendEmergencySituation}
            isLoading={isSentEmergencyLoading}
          />
        )}

        {openFinishEmergency && (
          <ConfirmModal
            open={openFinishEmergency}
            title={t("ui.attention")}
            description={t("ui.close_emergency_confirmation")}
            onCancel={handleCloseFinishEmergencyModal}
            onConfirm={handleFinishEmergencySituation}
            isLoading={isFinishEmergencyLoading}
          />
        )}

        {currentTab === LEAD_TABS.lead_details && (
          <LeadItemMainContainer
            leadData={leadData}
            documentError={documentError}
            setDocumentError={setDocumentError}
          />
        )}

        {currentTab === LEAD_TABS.customer_chat && (
          <ChatFirstVertion messageType={"lead"} />
        )}

        {currentTab === LEAD_TABS.driver_chat && (
          <ChatFirstVertion messageType={"cargo"} />
        )}

        {currentTab === LEAD_TABS.factor_chat && (
          <ChatFirstVertion messageType={"factoring"} />
        )}
      </Box>
    </Box>
  );
};

export default LeadItem;
