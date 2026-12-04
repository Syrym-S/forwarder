import { useTranslation } from "react-i18next";
import Header from "../../components/layout/header";
import SideBar from "../../components/layout/menu";
import MobileNavigation from "../../components/layout/mobile-navigation";
import NotificationPopup from "../../components/layout/notifications/notification-popup";
import RenderNotificationIcon from "../../shared/ui/render-notification-icon";
import { useEffect, useState } from "react";
import { Outlet, useMatches, useNavigate } from "react-router-dom";
import { Box, Slide, Snackbar, Typography } from "@mui/material";
import { useNotificationsStore } from "../store/notifications/noti-store";
import { useLeadsStore } from "../store/leads/leads-store";
import {
  getNotificationMessage,
  getNotificationTheme,
} from "../../shared/helpers/notifications/get-notification-message";
import { useWebPushStore } from "../store/notifications/web-push-store";
import { isNativePush, listenWebPush } from "../../services/push-notifications";
import { nativePushPath } from "../../services/native-push-navigation.js";
import { waitForPageConfig } from "../../services/web-push-api";
import { useAppDataFeaturesStore } from "../store/app-data-features/app-data-features-store.js";
import MobilePageTransition from "./mobile-page-transition";

const AppContentContainer = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    useWebPushStore.getState().initialize();
    let disposed = false;
    let unsubscribe;
    // WebSocket already displays foreground messages; consume FCM without another popup.
    waitForPageConfig()
      .then(() =>
        listenWebPush((notification) => {
          if (isNativePush) {
            const path = nativePushPath(
              notification.data?.link,
              import.meta.env.VITE_API_URL,
              window.APP_DATA?.mode === "staging",
            );
            navigate(path.replace(/^\/(?:staging\/)?forwarder/, "") || "/");
          }
        }),
      )
      .then((stop) => {
        if (disposed) stop();
        else unsubscribe = stop;
      })
      .catch((error) => useWebPushStore.setState({ error: error.message }));
    const restore = () => {
      if (isNativePush && document.visibilityState === "visible")
        useWebPushStore.getState().retry();
    };
    document.addEventListener("visibilitychange", restore);
    return () => {
      disposed = true;
      unsubscribe?.();
      document.removeEventListener("visibilitychange", restore);
    };
  }, [navigate]);

  const connectNotifications = useNotificationsStore(
    (state) => state.connectNotifications,
  );
  const newNotification = useNotificationsStore(
    (state) => state.newNotification,
  );
  const getAppDataFeatures = useAppDataFeaturesStore(
    (state) => state.getAppDataFeatures,
  );

  const [displayedNotification, setDisplayedNotification] =
    useState(newNotification);

  const matches = useMatches();
  const currentLead = useLeadsStore((state) => state.currentLead);
  const titleMatch = [...matches]
    .reverse()
    .find((match) => match.handle?.title || match.handle?.breadcrumb);
  const titleValue =
    titleMatch?.handle?.title || titleMatch?.handle?.breadcrumb;
  const title =
    typeof titleValue === "function"
      ? titleValue({ ...titleMatch, currentLead })
      : titleValue || t("ui.home_page");

  useEffect(() => {
    document.title = title;
  }, [title]);

  if (newNotification && newNotification !== displayedNotification) {
    setDisplayedNotification(newNotification);
  }

  const getNotifications = useNotificationsStore(
    (state) => state.getNotifications,
  );

  const clearNewNotificationValue = useNotificationsStore(
    (state) => state.clearNewNotificationValue,
  );

  const [notificationPopUpItem, setNotificationPopUpItem] = useState(null);

  const handleOpenPopUp = () => {
    setNotificationPopUpItem(newNotification);
  };

  useEffect(() => {
    return connectNotifications();
  }, [connectNotifications]);

  useEffect(() => {
    getNotifications(undefined, { showSnackbar: true });
    getAppDataFeatures();
  }, [getNotifications, getAppDataFeatures]);

  return (
    <>
      <Header />

      <Box style={{ display: "flex", width: "100%" }}>
        <SideBar />
      </Box>

      <Box
        flex={1}
        sx={{
          pb: {
            xs: "calc(var(--mobile-navigation-height) + var(--safe-bottom, 0px) + 12px)",
            sm: 0,
          },
        }}
      >
        <MobilePageTransition>
          <Outlet />
        </MobilePageTransition>
      </Box>

      <MobileNavigation />

      <Snackbar
        sx={{
          bottom: {
            xs: "calc(var(--mobile-navigation-height) + var(--safe-bottom, 0px) + 12px)",
          },
        }}
        open={!!newNotification}
        onClose={clearNewNotificationValue}
        onClick={handleOpenPopUp}
        slots={{ transition: Slide }}
        slotProps={{
          transition: {
            direction: "left",
            easing: { enter: "ease-out", exit: "ease-in-out" },
            onExited: () => setDisplayedNotification(null),
          },
        }}
        transitionDuration={{ enter: 300, exit: 300 }}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Box
          sx={{
            px: 1.5,
            py: 1.25,
            width: 280,
            minHeight: 80,
            backgroundColor: "primary.main",
            borderBottom: "1px solid rgba(0,0,0,0.1)",
            cursor: "pointer",
            borderRadius: 2,
            boxShadow: 2,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <Typography
            sx={{
              fontSize: "0.95rem",
              fontWeight: 500,
              display: "flex",
              alignItems: "center",
              gap: 0.75,
              color: "white",
              lineHeight: 1.2,
              mb: 0.5,
            }}
          >
            {displayedNotification && (
              <RenderNotificationIcon type={displayedNotification.type} />
            )}

            {getNotificationTheme(displayedNotification, i18n)}
          </Typography>

          <Typography
            sx={{
              fontSize: "0.75rem",
              color: "white",
              lineHeight: 1.3,

              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {getNotificationMessage(displayedNotification, i18n)}
          </Typography>
        </Box>
      </Snackbar>

      {notificationPopUpItem && (
        <NotificationPopup
          selectedNotification={notificationPopUpItem}
          setSelectedNotification={setNotificationPopUpItem}
        />
      )}
    </>
  );
};

export default AppContentContainer;
