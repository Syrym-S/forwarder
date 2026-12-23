import { Avatar, Box, Stack, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import MailOutlineRoundedIcon from "@mui/icons-material/MailOutlineRounded";
import { useTranslation } from "react-i18next";
import ContactValue from "../../shared/ui/contact-value";
import { getAgreementPartyDetails } from "../../shared/lib/agreements";

function ContactDetail({ icon: Icon, label, value, type, interactive }) {
  return (
    <Box
      sx={{ display: "flex", alignItems: "flex-start", gap: 1, minWidth: 0 }}
    >
      <Box
        sx={{
          width: label ? 30 : 18,
          height: label ? 30 : 20,
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
          borderRadius: 1.25,
          color: "text.secondary",
          bgcolor: label ? "background.paper" : "transparent",
        }}
      >
        <Box component={Icon} sx={{ fontSize: 16 }} />
      </Box>
      <Box sx={{ minWidth: 0, flex: 1, fontSize: 13 }}>
        {label && (
          <Typography
            component="div"
            color="text.secondary"
            sx={{ fontSize: 12, mb: 0.25 }}
          >
            {label}
          </Typography>
        )}
        {interactive && type ? (
          <ContactValue type={type} value={value} />
        ) : (
          <Typography
            component="div"
            sx={{ fontSize: 13, color: "text.primary" }}
          >
            {value}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

export default function PartyDetails({
  party,
  interactive = true,
  detailed = false,
}) {
  const { t } = useTranslation();
  const { name, address, bin, iin, isPerson, contacts } = getAgreementPartyDetails(party);
  return (
    <Stack
      spacing={detailed ? 2 : 1.25}
      sx={{ minWidth: 0, width: "100%", overflowWrap: "anywhere" }}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: "flex-start" }}>
        <Avatar
          variant="rounded"
          src={detailed ? party?.avatar : undefined}
          sx={(theme) => ({
            width: detailed ? 48 : 36,
            height: detailed ? 48 : 36,
            borderRadius: 2,
            bgcolor: alpha(theme.palette.primary.main, 0.07),
            color: "primary.main",
            flexShrink: 0,
            border: "1px solid",
            borderColor: alpha(theme.palette.primary.main, 0.1),
          })}
        >
          {isPerson ? (
            <PersonOutlineRoundedIcon fontSize="small" />
          ) : (
            <BusinessOutlinedIcon fontSize="small" />
          )}
        </Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: detailed ? 16 : 14,
              color: "font_color.heading",
              lineHeight: 1.45,
            }}
          >
            {name || t("ui.unnamed")}
          </Typography>
          {(bin || iin || isPerson) && (
            <Typography
              component="div"
              color="text.secondary"
              sx={{ mt: 0.5, fontSize: 12, lineHeight: 1.6 }}
            >
              {bin || iin ? (
                <>
                  {t(bin ? "ui.bin" : "ui.iin")}:{" "}
                  <Box
                    component="span"
                    sx={{
                      fontWeight: 500,
                      fontVariantNumeric: "tabular-nums",
                      letterSpacing: "0.02em",
                    }}
                  >
                    {bin || iin}
                  </Box>
                </>
              ) : (
                t("agreements.individual")
              )}
            </Typography>
          )}
        </Box>
      </Stack>
      {detailed && address && (
        <Typography variant="body2" color="text.secondary">
          {t("ui.company_address")}: {address}
        </Typography>
      )}
      {!party?.is_me &&
        contacts.map((person, index) => (
          <Stack
            key={index}
            spacing={detailed ? 1.5 : 0.75}
            sx={
              detailed
                ? {
                    p: 1.5,
                    bgcolor: "background.default",
                    borderRadius: 2,
                    border: "1px solid",
                    borderColor: "divider",
                  }
                : { pl: { xs: 0, sm: "46px" } }
            }
          >
            {person.fio && (detailed || person.fio !== name) && (
              <ContactDetail
                icon={PersonOutlineRoundedIcon}
                label={detailed ? t("ui.contact_person") : undefined}
                value={person.fio}
              />
            )}
            {person.phone && (
              <ContactDetail
                icon={PhoneOutlinedIcon}
                label={detailed ? t("ui.phone_2") : undefined}
                value={person.phone}
                type="phone"
                interactive={interactive}
              />
            )}
            {person.email && (
              <ContactDetail
                icon={MailOutlineRoundedIcon}
                label={detailed ? "Email" : undefined}
                value={person.email}
                type="email"
                interactive={interactive}
              />
            )}
          </Stack>
        ))}
    </Stack>
  );
}
