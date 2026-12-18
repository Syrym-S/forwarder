import ActionTooltip from "../../shared/ui/action-tooltip";
import { useEffect, useRef, useState } from "react";
import LogoutModal from "./logout-modal";
import "./style.css";
import Box from "@mui/material/Box";
import {
  AppBar,
  Avatar,
  Button,
  ClickAwayListener,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import NotificationsBlock from "./notifications/notifications-block";
import { useProfileStore } from "../../app/store/profile/profile-store";
import logo from "../../../assets/logo.png";
import ChatsContainer from "../chat/chats-container";
import LanguageSelect from "./language-select";
import { useTranslation } from "react-i18next";
import { useOptionsStore } from "../../app/store/options";
import { isAgreementsEnabled } from "../../shared/lib/agreements";

const Header = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const profileData = useProfileStore((state) => state.profileData);
  const getProfileData = useProfileStore((state) => state.getProfileData);
  const getLanguages = useOptionsStore((state) => state.getLanguages);

  const [profileAnchorEl, setProfileAnchorEl] = useState(null);
  const [profileMenuWidth, setProfileMenuWidth] = useState(null);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const profileCloseTimer = useRef(null);

  const isProfileMenuOpen = Boolean(profileAnchorEl);
  const userEmail = window?.APP_DATA?.user_email || t("ui.user");

  const handleOpenProfileMenu = (event) => {
    clearTimeout(profileCloseTimer.current);
    setProfileMenuWidth(event.currentTarget.getBoundingClientRect().width);
    setProfileAnchorEl(event.currentTarget);
  };

  const handleCloseProfileMenu = () => {
    clearTimeout(profileCloseTimer.current);
    setProfileAnchorEl(null);
  };

  const handleScheduleProfileClose = () => {
    clearTimeout(profileCloseTimer.current);
    profileCloseTimer.current = setTimeout(() => setProfileAnchorEl(null), 150);
  };

  useEffect(() => () => clearTimeout(profileCloseTimer.current), []);

  const handleNavigateProfile = () => {
    handleCloseProfileMenu();
    navigate("/profile");
  };

  const handleOpenLogoutModal = () => {
    handleCloseProfileMenu();
    setIsLogoutModalOpen(true);
  };

  const handleCloseLogoutModal = () => {
    setIsLogoutModalOpen(false);
  };

  useEffect(() => {
    getProfileData();
    getLanguages();
  }, [getProfileData, getLanguages]);

  useEffect(() => {
    if (!profileAnchorEl) return;

    const observer = new ResizeObserver(() => {
      setProfileMenuWidth(profileAnchorEl.getBoundingClientRect().width);
    });
    observer.observe(profileAnchorEl);

    return () => observer.disconnect();
  }, [profileAnchorEl]);

  return (
    <AppBar
      position="sticky"
      display="flex"
      sx={{
        top: 0,
        left: 0,
        height: 56,
        color: "#000000",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 16px",
        backgroundColor: "background.default",
        zIndex: 3,
        boxShadow: 0,
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
    >
      <Box
        sx={{
          display: "flex",
          gap: 1,
        }}
      >
        <Box
          component="img"
          src={logo}
          alt="Driver"
          sx={{
            height: 32,
            width: "auto",
            maxWidth: 150,
            objectFit: "contain",
            display: "block",
          }}
        />
      </Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <LanguageSelect />

        <NotificationsBlock />

        <ChatsContainer />

        <ClickAwayListener onClickAway={handleCloseProfileMenu}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <ActionTooltip
              title={isProfileMenuOpen ? "" : t("ui.open_profile_menu")}
            >
              <Button
                id="header-profile-button"
                variant="outlined"
                onClick={handleOpenProfileMenu}
                onMouseEnter={handleOpenProfileMenu}
                onMouseLeave={handleScheduleProfileClose}
                aria-label={t("ui.open_profile_menu")}
                aria-controls={
                  isProfileMenuOpen ? "header-profile-menu" : undefined
                }
                aria-haspopup="menu"
                aria-expanded={isProfileMenuOpen}
                sx={{
                  borderColor: "#B7CBF2",
                  color: "primary.main",
                  bgcolor: "background.default",
                  display: "flex",
                  gap: 1,
                  height: 40,
                  minWidth: 40,
                  maxWidth: { xs: 40, sm: 240, md: 320 },
                  textTransform: "none",
                  borderRadius: "10px",
                  px: { xs: 0.75, sm: 1 },
                  py: 0.75,
                  "&:hover": {
                    borderColor: "primary.main",
                    bgcolor: "#EDF4FF",
                  },
                  "&.Mui-focusVisible": {
                    outline: "2px solid",
                    outlineColor: "primary.main",
                    outlineOffset: 2,
                  },
                }}
              >
                <Avatar
                  src={profileData?.avatar || undefined}
                  sx={{
                    width: 28,
                    height: 28,
                    bgcolor: "#E2EEFF",
                    color: "primary.main",
                    fontSize: 16,
                    fontWeight: 500,
                    flexShrink: 0,
                  }}
                >
                  {userEmail.trim().charAt(0).toLocaleUpperCase()}
                </Avatar>
                <Typography
                  sx={{
                    display: {
                      xs: "none",
                      sm: "inline",
                    },
                    color: "primary.main",
                    fontSize: 13,
                    minWidth: 0,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {userEmail}
                </Typography>
              </Button>
            </ActionTooltip>

            <Menu
              id="header-profile-menu"
              anchorEl={profileAnchorEl}
              open={isProfileMenuOpen}
              onClose={handleCloseProfileMenu}
              hideBackdrop
              disableScrollLock
              disableEnforceFocus
              anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
              transformOrigin={{ vertical: "top", horizontal: "left" }}
              slotProps={{
                root: { sx: { pointerEvents: "none" } },
                paper: {
                  onMouseEnter: () => clearTimeout(profileCloseTimer.current),
                  onMouseLeave: handleScheduleProfileClose,
                  sx: {
                    pointerEvents: "auto",
                    width: {
                      sx: 300,
                      md: profileMenuWidth,
                    },
                    boxSizing: "border-box",
                    borderRadius: "16px",
                    border: "1px solid #D8E0ED",
                    bgcolor: "background.paper",
                    boxShadow: "0 12px 32px rgba(22, 45, 80, 0.12)",
                  },
                },
                list: {
                  "aria-labelledby": "header-profile-button",
                  sx: {
                    py: 1,
                    "& .MuiMenuItem-root": {
                      minHeight: 40,
                      px: 2.5,
                      py: 1,
                      fontSize: 14,
                      lineHeight: "20px",
                      color: "#172B4D",
                      fontWeight: 400,
                      "&:hover, &.Mui-focusVisible": {
                        bgcolor: "#EDF4FF",
                      },
                    },
                  },
                },
              }}
            >
              <MenuItem onClick={handleNavigateProfile}>
                {t("menu.profile")}
              </MenuItem>

              {isAgreementsEnabled(window.APP_DATA?.features) && (
                <MenuItem
                  onClick={() => {
                    handleCloseProfileMenu();
                    navigate("/agreements");
                  }}
                >
                  {t("agreements.heading")}
                </MenuItem>
              )}

              <MenuItem
                onClick={() => {
                  handleCloseProfileMenu();
                  navigate("/settings");
                }}
              >
                {t("menu.settings")}
              </MenuItem>

              <MenuItem
                onClick={() => {
                  handleCloseProfileMenu();
                  navigate("/complaints");
                }}
              >
                {t("menu.complaints")}
              </MenuItem>

              <MenuItem onClick={handleOpenLogoutModal}>
                {t("menu.logout")}
              </MenuItem>
            </Menu>
          </Box>
        </ClickAwayListener>
        {isLogoutModalOpen && (
          <LogoutModal
            open={isLogoutModalOpen}
            handleOpenModal={handleCloseLogoutModal}
            handleCloseProfile={handleCloseProfileMenu}
          />
        )}
      </Box>
    </AppBar>
  );
};

export default Header;
