import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import { Link } from "react-router-dom";
import TooltipIconButton from "../tooltip-icon-button";

const SectionArrowLink = ({ to, label }) => (
  <TooltipIconButton
    component={Link}
    to={to}
    title={label}
    aria-label={label}
    sx={{
      width: 40,
      height: 40,
      flexShrink: 0,
      borderRadius: 2.5,
      border: "1px solid",
      borderColor: "primary.light",
      bgcolor: "background.main",
      color: "primary.main",
      transition: "background-color 160ms ease, color 160ms ease, box-shadow 160ms ease",
      "&:hover": { bgcolor: "primary.main", color: "primary.contrastText", boxShadow: 2 },
      "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 3 },
      "& .MuiSvgIcon-root": { fontSize: 20 },
      "@media (prefers-reduced-motion: reduce)": { transition: "none" },
    }}
  >
    <ArrowForwardRounded />
  </TooltipIconButton>
);

export default SectionArrowLink;
