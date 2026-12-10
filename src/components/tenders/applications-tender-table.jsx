import DataGrid from "../../shared/ui/drilldown-data-grid";
import { useNavigate } from "react-router-dom";
import Paper from "@mui/material/Paper";
import useAppTenederColumns from "../../shared/hooks/tenders/use-app-tender-columns";

const ApplicationsTenderTable = (tenders) => {
  const navigate = useNavigate();
  const columns = useAppTenederColumns(tenders);

  return (
    <Paper sx={{ height: "70vh", my: "10px" }}>
      <DataGrid
        hideFooter
        rows={tenders.tenders}
        onOpenRow={(row) => navigate(`/tenders/${row.id}`)}
        getRowId={(row) => row.id}
        columns={columns}
        sx={{
          border: 0,
          boxShadow: 0,
          minHeight: "80vh",
          "& .MuiDataGrid-row:nth-of-type(even)": {
            backgroundColor: "#f5f7fa",
          },

          "& .MuiDataGrid-row:nth-of-type(odd)": {
            backgroundColor: "#ffffff",
          },
        }}
      />
    </Paper>
  );
};

export default ApplicationsTenderTable;
