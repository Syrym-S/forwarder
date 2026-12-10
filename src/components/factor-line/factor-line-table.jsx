import { Paper } from "@mui/material";
import { useTranslation } from "react-i18next";
import DataGrid from "../../shared/ui/drilldown-data-grid";
import { useNavigate } from "react-router-dom";
import { getFactoringLinePath } from "../../shared/helpers/factoring/factoring-line";
import useFactoringLineColumns from "../../shared/hooks/factor-line";

const getRowHeight = () => "auto";

const FactorLineTable = ({ lines }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const columns = useFactoringLineColumns();

  return (
    <Paper
      variant="outlined"
      sx={{
        width: "100%",
        minWidth: 0,
        height: { xs: "min(560px, 70dvh)", md: "min(720px, 75dvh)" },
        minHeight: 320,
        borderRadius: 3,
        overflow: "hidden",
      }}
    >
      <DataGrid
        hideFooter
        rows={lines}
        onOpenRow={(row) => navigate(getFactoringLinePath(row))}
        columns={columns}
        getRowHeight={getRowHeight}
        getEstimatedRowHeight={() => 64}
        columnHeaderHeight={44}
        disableRowSelectionOnClick
        sx={{
          border: 0,
          minWidth: 0,
          "& .MuiDataGrid-cell": {
            display: "flex",
            alignItems: "center",
            px: 1,
            py: 0.5,
            lineHeight: 1.3,
          },
          "& .MuiDataGrid-cell--textRight": { justifyContent: "flex-end" },
          "& .MuiDataGrid-cell--textCenter": { justifyContent: "center" },
          "& .MuiDataGrid-columnHeader": { px: 1 },
          "& .MuiDataGrid-row:nth-of-type(even)": { bgcolor: "background.slate" },
        }}
        localeText={{ noRowsLabel: t("ui.list_empty") }}
      />
    </Paper>
  );
};

export default FactorLineTable;
