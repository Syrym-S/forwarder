import { useTranslation } from "react-i18next";
import Tooltip from "../../shared/ui/action-tooltip";
import { Box, IconButton, Stack, Typography } from "@mui/material";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { formatApiDate } from "../../shared/helpers/api-date.js";
import { useTendersStore } from "../../app/store/tenders/tender-store";
import { STATUS } from "../../shared/const/tenders";

const ParticipantCard = ({ tender, tender_id, participant }) => {
  const { t } = useTranslation();
  const deleteParticipant = useTendersStore((state) => state.deleteParticipant);
  const getTenderDetails = useTendersStore((state) => state.getTenderDetails);

  const handleDeleteParticipant = async () => {
    await deleteParticipant(tender_id, participant.participant_id);
    await getTenderDetails(tender_id);
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        p: 1.5,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        bgcolor: "background.default",
      }}
    >
      <Stack spacing={0.5} sx={{ minWidth: 0 }}>
        <Typography
          variant="caption"
          sx={{
            color: "text.secondary",
          }}
          display="block"
        >{t("ui.added_date", { value1: formatApiDate(participant.created_at, "YYYY/MM/DD") })}</Typography>

        <Box
          sx={{
            display: "flex",
            gap: 1,
            flexWrap: "wrap",
          }}
        >
          <Typography
            sx={{
              fontWeight: 500,
              fontSize: 13,
              overflowWrap: "anywhere",
              color: "color.slate_2",
            }}
          >{t("ui.person_name", { value1: participant.person_fio })}</Typography>
          <Typography
            sx={{
              fontWeight: 500,
              fontSize: 13,
              overflowWrap: "anywhere",
              color: "color.slate_2",
            }}
          >{t("ui.iin_value", { value1: participant.person_iin })}</Typography>
        </Box>
      </Stack>

      {tender.status !== STATUS.closed &&
        tender.status !== STATUS.cancelled && (
          <Tooltip
            title={t("ui.remove_participant")}
            placement="top"
            arrow
            disableInteractive
            slotProps={{
              tooltip: {
                sx: {
                  bgcolor: "grey.900",
                  px: 1.5,
                  py: 1,
                  borderRadius: 2,
                  fontSize: 12,
                  fontWeight: 500,
                  boxShadow: 3,
                },
              },
              arrow: { sx: { color: "grey.900" } },
            }}
          >
            <IconButton
              aria-label={t("ui.remove_participant")}
              color="error"
              onClick={handleDeleteParticipant}
            >
              <DeleteOutlineRoundedIcon />
            </IconButton>
          </Tooltip>
        )}
    </Box>
  );
};

export default ParticipantCard;
