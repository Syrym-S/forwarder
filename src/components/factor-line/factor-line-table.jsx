import { useTranslation } from "react-i18next";
import AppTable from "../../shared/ui/app-table";
import { useNavigate } from "react-router-dom";
import { getFactoringLinePath } from "../../shared/helpers/factoring/factoring-line";
import useFactoringLineColumns from "../../shared/hooks/factor-line";

const getRowHeight = () => "auto";

const FactorLineTable = ({ lines }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const columns = useFactoringLineColumns();

  return (
    <AppTable
      rows={lines}
      onOpenRow={(row) => navigate(getFactoringLinePath(row))}
      columns={columns}
      getRowHeight={getRowHeight}
      getEstimatedRowHeight={() => 64}
      sx={{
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
      }}
      localeText={{ noRowsLabel: t("ui.list_empty") }}
    />
  );
};

export default FactorLineTable;
