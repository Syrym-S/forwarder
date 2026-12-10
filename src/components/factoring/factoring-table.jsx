import { useTranslation } from "react-i18next";
import useFactoringColumns from "../../shared/hooks/fatorings/use-factoring-columns";
import DataGrid from "../../shared/ui/drilldown-data-grid";
import { useNavigate } from "react-router-dom";
import { CircularProgress, Paper } from "@mui/material";
import { useFactoringStore } from "../../app/store/factoring/factoring-store";

const FactoringTable = ({ factorings }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const columns = useFactoringColumns(factorings);

  const isLoading = useFactoringStore((state) => state.isLoading);

  return (
    <Paper sx={{ height: "70vh", my: "10px" }}>
      <DataGrid
        rows={factorings}
        onOpenRow={(row) => navigate(`/factoring/${row.id}`)}
        getRowId={(row) => row.id}
        columns={columns}
        rowHeight={64}
        columnHeaderHeight={44}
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
          "& .MuiDataGrid-row:nth-of-type(even)": {
            backgroundColor: "#f5f7fa",
          },

          "& .MuiDataGrid-row:nth-of-type(odd)": {
            backgroundColor: "#ffffff",
          },
        }}
        hideFooter
      />
    </Paper>
  );
};

export default FactoringTable;
