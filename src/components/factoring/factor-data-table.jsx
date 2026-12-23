import AppTable from "../../shared/ui/app-table";
import { useTranslation } from "react-i18next";
import {
  TableBody,
  TableCell,
  TableRow,
} from "@mui/material";

const FactorDataTable = ({ factor }) => {
  const { t } = useTranslation();
  const rows = [
    {
      label: t("ui.full_name"),
      value: factor?.person_fio,
    },
    {
      label: "Email",
      value: factor?.email,
    },
    {
      label: t("ui.iin"),
      value: factor?.person_iin,
    },
    {
      label: t("ui.number"),
      value: factor?.person_phone,
    },
    {
      label: t("ui.company"),
      value: factor?.company_name,
    },
    {
      label: t("ui.bin"),
      value: factor?.company_bin,
    },
    {
      label: t("ui.company_address"),
      value: factor?.company_address,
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

export default FactorDataTable;
