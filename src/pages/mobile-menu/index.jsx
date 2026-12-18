import PersonOutlined from "@mui/icons-material/PersonOutlined";
import SettingsOutlined from "@mui/icons-material/SettingsOutlined";
import ReportProblemOutlined from "@mui/icons-material/ReportProblemOutlined";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import RootLayout from "../../components/layout/root-layout";

import { Box, ButtonBase, Paper, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { SupportContacts } from "../../components/layout/menu";
import { useNavigationItems } from "../../components/layout/use-navigation-items";
import { isAgreementsEnabled } from "../../shared/lib/agreements";

const accountItems = [
  { path: "/profile", label: "menu.profile", icon: PersonOutlined },
  { path: "/agreements", label: "agreements.heading", icon: DescriptionOutlined },
  { path: "/settings", label: "menu.settings", icon: SettingsOutlined },
  {
    path: "/complaints",
    label: "menu.complaints",
    icon: ReportProblemOutlined,
  },
];

export default function MobileMenuPage() {
  const { t } = useTranslation();
  const sections = useNavigationItems();
  const items = [
    ...sections.flatMap((section) => section.items),
    ...accountItems.filter((item) => item.path !== "/agreements" || isAgreementsEnabled(window.APP_DATA?.features)),
  ];

  return (
    <RootLayout withoutDataCheck>
      <Typography
        component="h1"
        sx={{ fontSize: 24, fontWeight: 700, color: "#16243E", mb: 2 }}
      >
        {t("menu.all_sections")}
      </Typography>
      <Paper
        component="nav"
        aria-label={t("menu.all_sections")}
        variant="outlined"
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          borderRadius: 3,
          overflow: "hidden",
          borderColor: "#E8EDF5",
        }}
      >
        {items.map((item) => {
          const { path, label, icon: Icon } = item;
          return (
            <ButtonBase
              key={path}
              component={NavLink}
              to={path}
              end={path === "/"}
              sx={{
                minWidth: 0,
                minHeight: 112,
                px: 1,
                py: 2,
                flexDirection: "column",
                gap: 1.25,
                color: "#526079",
                textDecoration: "none",
                boxShadow: "1px 0 0 #E8EDF5, 0 1px 0 #E8EDF5",
                "&:hover, &.Mui-focusVisible": {
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04),
                },
                "&.Mui-focusVisible": {
                  outline: "2px solid",
                  outlineColor: "primary.main",
                  outlineOffset: -2,
                },
                "&.active": {
                  color: "primary.main",
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                },
              }}
            >
              <Icon sx={{ fontSize: 28, color: "primary.main" }} />
              <Typography
                component="span"
                sx={{
                  fontSize: 12,
                  lineHeight: 1.4,
                  textAlign: "center",
                  overflowWrap: "anywhere",
                }}
              >
                {t(label)}
              </Typography>
            </ButtonBase>
          );
        })}
      </Paper>
      <Box sx={{ mt: 3, p: 2, bgcolor: "#EDF1F7", borderRadius: 3 }}>
        <Typography sx={{ fontSize: 15, fontWeight: 600, color: "#16243E" }}>
          {t("ui.need_help")}
        </Typography>
        <Typography sx={{ fontSize: 12, color: "#526079", mt: 0.5, mb: 1.5 }}>
          {t("ui.support_availability")}
        </Typography>
        <SupportContacts />
      </Box>
    </RootLayout>
  );
}
