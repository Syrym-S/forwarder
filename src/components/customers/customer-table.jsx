import { useTranslation } from "react-i18next";
import AppTable from "../../shared/ui/app-table";
import useCustomersColumns from "../../shared/hooks/customers/use-customers-columns";

const CustomersTable = ({ customers, setSelectedCustomer }) => {
  const { t } = useTranslation();
  const columns = useCustomersColumns();

  return (
    <AppTable
      rows={customers}
      columns={columns}
      onOpenRow={setSelectedCustomer}
      localeText={{ noRowsLabel: t("ui.customer_list_empty") }}
    />
  );
};

export default CustomersTable;
