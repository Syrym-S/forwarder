import { BottomNavigation, BottomNavigationAction, Paper } from "@mui/material";
import { alpha } from "@mui/material/styles";
import MoreHoriz from "@mui/icons-material/MoreHoriz";
import { Link, matchPath, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useNavigationItems } from "./use-navigation-items";

const tabs = [
  {
    id: "home",
    label: "menu.home_page",
    path: "/",
    matches: ["/"],
  },
  {
    id: "leads",
    label: "menu.leads",
    path: "/active-leads",
    matches: ["/active-leads/*", "/history-leads/*", "/leads/*"],
  },
  {
    id: "finances",
    label: "menu.factorings",
    path: "/factorings",
    matches: [
      "/factorings/*",
      "/factoring/*",
      "/factoring-lines/*",
      "/account/*",
    ],
  },
  {
    id: "auctions",
    label: "menu.auctions",
    path: "/tender-applications",
    matches: [
      "/tender-applications/*",
      "/tender-forwarders/*",
      "/tenders/*",
      "/tenders-driver/*",
      "/tenders-history/*",
    ],
  },
  { id: "more", label: "menu.more", path: "/menu", icon: MoreHoriz },
];

export default function MobileNavigation() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const sections = useNavigationItems();
  const visibleTabs = tabs.filter(
    (tab) =>
      tab.id === "more" || sections.some((section) => section.id === tab.id),
  );
  const activeTab =
    visibleTabs.find((tab) =>
      tab.matches?.some((path) => matchPath(path, pathname)),
    )?.id ?? "more";

  return (
    <Paper
      component="nav"
      aria-label={t("menu.navigation")}
      elevation={0}
      sx={{
        display: { xs: "block", sm: "none" },
        position: "fixed",
        bottom: -1,
        insetInline: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        borderTop: "1px solid #E8EDF5",
        borderRadius: 0,
        bgcolor: "background.paper",
        boxShadow: "0 -4px 20px rgba(22, 45, 80, 0.04)",
      }}
    >
      <BottomNavigation
        showLabels
        value={activeTab}
        sx={{
          height: "var(--mobile-navigation-height)",
          bgcolor: "transparent",
          alignItems: "center",
          gap: 0.5,
          px: 1,
          "& .MuiBottomNavigationAction-root": {
            minWidth: 0,
            maxWidth: "none",
            minHeight: 52,
            px: 0.25,
            py: 0.75,
            gap: 0.5,
            color: "color.slate_2",
            borderRadius: "12px",
            "&.Mui-selected": {
              color: "primary.main",
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
            },
            "&.Mui-focusVisible": {
              outline: "2px solid",
              outlineColor: "primary.main",
              outlineOffset: -2,
            },
          },
          "& .MuiBottomNavigationAction-label, & .MuiBottomNavigationAction-label.Mui-selected":
            {
              fontSize: "clamp(9px, 2.5vw, 11px)",
              fontWeight: 500,
              lineHeight: 1.25,
              textAlign: "center",
              overflowWrap: "anywhere",
            },
          "& .MuiSvgIcon-root": { fontSize: 22 },
        }}
      >
        {visibleTabs.map((tab) => {
          const { id, label, path } = tab;
          const Icon =
            tab.icon ??
            sections
              .find((section) => section.id === id)
              .items.find((item) => item.path === path).icon;
          return (
            <BottomNavigationAction
              key={id}
              value={id}
              label={t(label)}
              icon={<Icon />}
              component={Link}
              to={path}
              aria-current={activeTab === id ? "page" : undefined}
            />
          );
        })}
      </BottomNavigation>
    </Paper>
  );
}
