import { useTranslation } from "react-i18next";
import useFactoringColumns from "../../shared/hooks/fatorings/use-factoring-columns";
import AppTable from "../../shared/ui/app-table";
import { useNavigate } from "react-router-dom";
import { CircularProgress } from "@mui/material";
import { useFactoringStore } from "../../app/store/factoring/factoring-store";

const FactoringTable = ({ factorings }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const columns = useFactoringColumns(factorings);

  const isLoading = useFactoringStore((state) => state.isLoading);

  return (
    <AppTable
      rows={factorings}
      onOpenRow={(row) => navigate(`/factoring/${row.id}`)}
      getRowId={(row) => row.id}
      columns={columns}
      localeText={{
        noRowsLabel: isLoading ? <CircularProgress /> : t("dashboard.list_empty"),
      }}
      sx={{
        "& .MuiDataGrid-cell": {
          display: "flex",
          alignItems: "center",
          px: 1,
          py: 0,
          lineHeight: 1.3,
        },
        "& .MuiDataGrid-cell--textRight": { justifyContent: "flex-end" },
        "& .MuiDataGrid-cell--textCenter": { justifyContent: "center" },
        "& .MuiDataGrid-columnHeader": { px: 1 },
      }}
    />
  );
};

export default FactoringTable;
