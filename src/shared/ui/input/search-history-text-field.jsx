import { Box, Button, TextField, Typography } from "@mui/material";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import { useTranslation } from "react-i18next";
import { useSearchHistory } from "../../hooks/use-search-history.js";
import { searchCache } from "../../lib/search-cache.js";

function HistoryField({ searchId, onHistorySelect, helperText, slotProps, onChange, disabled, sx, ...props }) {
  const { t } = useTranslation();
  const history = useSearchHistory(searchId);
  const showHistory = !disabled && history.length > 0;

  return (
    <TextField
      {...props}
      sx={[
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
        {
          position: "relative",
          "&:focus-within [data-search-history]": { display: "flex" },
        },
      ]}
      disabled={disabled}
      onChange={onChange}
      slotProps={{
        ...slotProps,
        formHelperText: showHistory
          ? {
              ...slotProps?.formHelperText,
              component: "div",
              sx: [
                ...(Array.isArray(slotProps?.formHelperText?.sx)
                  ? slotProps.formHelperText.sx
                  : slotProps?.formHelperText?.sx ? [slotProps.formHelperText.sx] : []),
                ...(!helperText ? [{ m: 0 }] : []),
              ],
            }
          : slotProps?.formHelperText,
      }}
      helperText={showHistory ? (
        <>
          {helperText}
          <Box component="span" role="group" data-search-history="" aria-label={t("lead_form.address_search_history")}
            sx={{
              position: "absolute", top: "100%", left: 0, right: 0,
              zIndex: (theme) => theme.zIndex.modal + 1,
              display: "none", flexWrap: "wrap", alignItems: "center", gap: 0.5,
              mt: 0.5, p: 1, border: "1px solid", borderColor: "divider",
              borderRadius: 2, bgcolor: "background.paper", boxShadow: 2,
            }}>
            <Typography component="span" sx={{ width: "100%", fontSize: 11, color: "text.secondary" }}>
              {t("lead_form.address_search_history")}
            </Typography>
            {history.slice(0, 5).map(({ query }) => (
              <Button
                key={query.toLocaleLowerCase()}
                type="button"
                size="small"
                title={query}
                startIcon={<HistoryRoundedIcon sx={{ fontSize: "14px !important" }} />}
                onMouseDown={(event) => event.preventDefault()}
                onKeyDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  searchCache.remember(searchId, query);
                  if (onHistorySelect) onHistorySelect(query);
                  else onChange?.({ target: { value: query }, currentTarget: { value: query } });
                }}
                sx={{ minWidth: 0, maxWidth: "100%", py: 0.25, px: 0.75, borderRadius: 1,
                  fontSize: 12, textTransform: "none", bgcolor: "action.hover",
                  color: "text.secondary", justifyContent: "flex-start" }}
              >
                <Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{query}</Box>
              </Button>
            ))}
          </Box>
        </>
      ) : helperText}
    />
  );
}

export default function SearchHistoryTextField({ searchId, onHistorySelect, ...props }) {
  return searchId
    ? <HistoryField {...props} searchId={searchId} onHistorySelect={onHistorySelect} />
    : <TextField {...props} />;
}
