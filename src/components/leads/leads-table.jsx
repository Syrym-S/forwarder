import useLeadsColumns from "../../shared/hooks/leads/use-leads-columns";
import AppTable from "../../shared/ui/app-table";
import { isDraftLead } from "../../shared/lib/lead-draft";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const LeadsTable = ({ leads }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const columns = useLeadsColumns();

  return (
    <AppTable
      rows={leads}
      columns={columns}
      onOpenRow={(row) => navigate(`/leads/${row.id}`)}
      getRowClassName={({ row }) => (isDraftLead(row) ? "lead-draft" : "")}
      sx={{
        "& .MuiDataGrid-row.lead-draft": {
          backgroundColor: "#fff8e1",
          borderLeft: "3px solid",
          borderLeftColor: "warning.main",
        },
      }}
      localeText={{ noRowsLabel: t("active_leads.empty_list") }}
    />
  );
};

export default LeadsTable;
