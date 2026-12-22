import AppTable from "../../shared/ui/app-table";
import { useNavigate } from "react-router-dom";
import useAppTenederColumns from "../../shared/hooks/tenders/use-app-tender-columns";

const ApplicationsTenderTable = ({ tenders }) => {
  const navigate = useNavigate();
  const columns = useAppTenederColumns();

  return (
    <AppTable
      rows={tenders}
      columns={columns}
      onOpenRow={(row) => navigate(`/tenders/${row.id}`)}
    />
  );
};

export default ApplicationsTenderTable;
