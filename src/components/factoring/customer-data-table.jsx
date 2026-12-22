import AppTable from "../../shared/ui/app-table";
import { useTranslation } from "react-i18next";
import {
  Chip,
  TableBody,
  TableCell,
  TableRow,
} from "@mui/material";

const CustomerDataTable = ({ customer, verified_customer }) => {
  const { t } = useTranslation();
  const rows = [
    {
      label: t("ui.full_name"),
      value: customer?.fullname,
    },
    {
      label: t("ui.bin"),
      value: customer?.bin || customer?.company_bin,
    },
    {
      label: t("ui.confirmation"),
      value: (
        <Chip
          label={
            verified_customer ? t("ui.customer_confirmed") : t("ui.customer_not_confirmed")
          }
          variant="outlined"
          color={verified_customer ? "success" : "error"}
          sx={{
            maxWidth: "100%",
            height: "auto",
            minHeight: 32,
            "& .MuiChip-label": {
              whiteSpace: "normal",
              overflowWrap: "anywhere",
              py: 0.5,
            },
          }}
        />
      ),
    },
  ];

  return (
    <AppTable variant="static" size="small">
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.label}>
            <TableCell>{row.label}:</TableCell>
            <TableCell>{row.value || t("ui.not_specified")}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </AppTable>
  );
};

export default CustomerDataTable;
