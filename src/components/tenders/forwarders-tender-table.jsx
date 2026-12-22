import { useTranslation } from "react-i18next";
import AppTable from "../../shared/ui/app-table";
import { useNavigate } from "react-router-dom";
import useForwarderTenderColumns from "../../shared/hooks/tenders/use-forwarder-tender-columns";

const ForwardersTenderTable = ({ tenders }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const columns = useForwarderTenderColumns();

  return (
    <AppTable
      rows={tenders}
      columns={columns}
      onOpenRow={(row) => navigate(`/tenders-driver/${row.id}`)}
      localeText={{ noRowsLabel: t("ui.add_auction_empty_hint") }}
    />
  );
};

export default ForwardersTenderTable;
