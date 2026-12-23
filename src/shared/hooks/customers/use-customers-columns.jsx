import { useTranslation } from "react-i18next";
import { Tooltip, Typography } from "@mui/material";

const useCustomersColumns = () => {
  const { t } = useTranslation();
  const columns = [
    {
      field: "id",
      headerName: "ID",
      width: 80,
    },
    {
      field: "company_name",
      headerName: t("ui.name_2"),
      minWidth: 200,
      flex: 1,
    },
    { field: "company_bin", headerName: t("ui.bin"), width: 150 },
    {
      field: "company_type",
      headerName: t("ui.company_type"),
      width: 170,
    },
    {
      field: "company_address",
      headerName: t("ui.address"),
      minWidth: 240,
      flex: 1.2,
    },
    {
      field: "invite_link",
      cellClassName: "row-action-cell",
      headerName: t("ui.invitation_link_2"),
      width: 220,
      renderCell: ({ value }) => (
        <Tooltip title={t("ui.click_to_copy")}>
          <Typography
            component="span"
            data-no-row-open
            onClick={() => navigator.clipboard.writeText(value)}
            sx={{
              cursor: "pointer",
              display: "block",
              maxWidth: "100%",
              color: "primary.main",
              textDecoration: "underline",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {value}
          </Typography>
        </Tooltip>
      ),
    },
  ];

  return columns;
};

export default useCustomersColumns;
