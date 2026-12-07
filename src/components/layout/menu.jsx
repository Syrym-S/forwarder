import { useState } from "react";
import { Box, Button, Tooltip, Typography } from "@mui/material";
import { NavLink } from "react-router-dom";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import MarkunreadOutlinedIcon from "@mui/icons-material/MarkunreadOutlined";
import { useNavigationItems } from "./use-navigation-items";
import "./style.css";
import { useTranslation } from "react-i18next";

export function SupportContacts() {
  const { t } = useTranslation();
  const supportEmail = window?.APP_DATA?.support?.email;
  const supportPhone = window?.APP_DATA?.support?.phone;

  const [copied, setCopied] = useState(false);

  const handleCopyPhone = async (event) => {
    event.stopPropagation();

    await navigator.clipboard.writeText(supportPhone);

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 1500);
  };

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "1fr",
        gap: 1,
        minWidth: 0,
      }}
    >
      <Tooltip title={supportEmail} placement="top" arrow>
        <Button
          component="a"
          href={`mailto:${supportEmail}?subject=${encodeURIComponent(
            t("ui.support_request_subject"),
          )}&body=${encodeURIComponent(t("ui.support_request_body"))}`}
          sx={{
            boxShadow: 0,
            fontSize: 12,
            color: "rgb(82, 96, 121)",
            borderRadius: "8px",
            border: "solid 1px rgb(181, 186, 194)",
            fontWeight: 600,
            textTransform: "lowercase",

            "& .MuiButton-startIcon": {
              flexShrink: 0,
            },

            "&:hover": {
              border: "solid 1px rgb(49, 51, 54)",
            },
          }}
          startIcon={<MarkunreadOutlinedIcon />}
        >
          <Box
            component="span"
            sx={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {supportEmail}
          </Box>
        </Button>
      </Tooltip>

      <Tooltip
        title={copied ? t("ui.copied") : t("ui.copy_number")}
        placement="top"
        arrow
        open={copied ? true : undefined}
      >
        <Button
          onClick={handleCopyPhone}
          sx={{
            boxShadow: 0,
            fontSize: 12,

            color: "rgb(82, 96, 121)",
            borderRadius: "8px",
            border: "solid 1px rgb(181, 186, 194)",
            fontWeight: 600,
            textTransform: "lowercase",

            "& .MuiButton-startIcon": {
              flexShrink: 0,
            },

            "&:hover": {
              border: "solid 1px rgb(49, 51, 54)",
            },
          }}
          startIcon={<PhoneOutlinedIcon />}
        >
          {supportPhone}
        </Button>
      </Tooltip>
    </Box>
  );
}

const SideBar = () => {
  const { t } = useTranslation();
  const features = window.APP_DATA?.features || {};
  // const visibleMenuItems = menuItems.filter(
  //   (item) =>
  //     (!item.feature || features[item.feature] !== false) &&
  //     (!item.isVisible || item.isVisible(features)),
  // );
  const visibleMenuItems = useNavigationItems();

  return (
    <Box
      sx={{
        backgroundColor: "rgb(245, 247, 250)",
        height: "100vh",
        pt: 8,
        transition: "0.2s",
        overflowY: "auto",
        width: {
          xs: "0",
          sm: "20vw",
        },
        display: {
          xs: "none",
          sm: "flex",
        },
        position: "fixed",
        top: 0,
        left: 0,
        flexDirection: "column",
        justifyContent: "space-between",
        zIndex: 2,
        borderRight: "1px solid",
        borderColor: "divider",
      }}
    >
      <Box>
        {visibleMenuItems.map((item) => (
          <Box key={item.id}>
            {item.label && (
              <Typography
                component="p"
                sx={{
                  fontSize: "1rem",
                  color: "#2b2a2a",
                  padding: "3px 15px",
                  fontWeight: "light",
                  letterSpacing: "0.1em",
                }}
              >
                {t(item.label)}
              </Typography>
            )}
            {item.items.map((sub_item) => (
              <Tooltip
                key={sub_item.path}
                title={t(sub_item.tooltip)}
                placement="right"
                arrow
                slotProps={{
                  tooltip: {
                    sx: {
                      bgcolor: "#162D50",
                      color: "#fff",
                      borderRadius: "8px",
                      px: 1.25,
                      py: 0.75,
                      fontSize: 12,
                      fontWeight: 600,
                      lineHeight: "16px",
                      maxWidth: 320,
                      boxShadow: "0 6px 18px rgba(22, 45, 80, 0.16)",
                    },
                  },
                  arrow: {
                    sx: { color: "#162D50" },
                  },
                }}
                disableInteractive
              >
                <NavLink
                  className={"link"}
                  to={sub_item.path}
                  style={({ isActive }) => ({
                    color: isActive && "rgb(24, 87, 196)",
                    backgroundColor: isActive && "rgba(24, 87, 196, 0.08)",
                    borderRadius: isActive && "5px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    fontWeight: 200,
                    letterSpacing: "0.075em",
                    fontSize: "0.9em",
                  })}
                >
                  <sub_item.icon sx={{ fontSize: "1.1rem" }} />{" "}
                  {t(sub_item.label)}
                </NavLink>
              </Tooltip>
            ))}
          </Box>
        ))}
      </Box>

      <Box
        sx={{
          m: 2,
          padding: "20px",
          background: "rgba(226, 230, 238, 0.4)",
          border: "1px solid rgb(226, 230, 238)",
          borderRadius: 3,
        }}
      >
        <Typography
          sx={{
            fontSize: "15px",
            fontWeight: 600,
            color: "rgb(22, 36, 62)",
          }}
        >
          {t("ui.need_help")}
        </Typography>
        <Typography
          sx={{
            fontWeight: "400",
            fontSize: 12,
          }}
        >
          {t("ui.support_availability")}
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: 1,
            py: 1,
          }}
        >
          <SupportContacts />
        </Box>
      </Box>
    </Box>
  );
};

export default SideBar;
