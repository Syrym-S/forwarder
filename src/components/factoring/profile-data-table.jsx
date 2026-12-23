import AppTable from "../../shared/ui/app-table";
import { useTranslation } from "react-i18next";
import {
  TableBody,
  TableCell,
  TableRow,
} from "@mui/material";
import { useProfileStore } from "../../app/store/profile/profile-store";

const ProfileDataTable = () => {
  const { t } = useTranslation();
  const profileData = useProfileStore((state) => state.profileData);

  const rows = [
    {
      label: t("ui.full_name"),
      value: profileData?.person_fio,
    },
    {
      label: "Email",
      value: profileData?.email,
    },
    {
      label: t("ui.iin"),
      value: profileData?.person_iin,
    },
    {
      label: t("ui.number"),
      value: profileData?.person_phone,
    },
    {
      label: t("ui.company"),
      value: profileData?.company_name,
    },
    {
      label: t("ui.bin"),
      value: profileData?.company_bin,
    },
    {
      label: t("ui.company_address"),
      value: profileData?.company_address,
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

export default ProfileDataTable;
