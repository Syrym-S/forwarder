import RouteOutlined from "@mui/icons-material/RouteOutlined";
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import HistoryOutlined from "@mui/icons-material/HistoryOutlined";
import AccountBalanceOutlined from "@mui/icons-material/AccountBalanceOutlined";
import HandshakeOutlined from "@mui/icons-material/HandshakeOutlined";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import DriveEtaOutlined from "@mui/icons-material/DriveEtaOutlined";
import LibraryBooksOutlined from "@mui/icons-material/LibraryBooksOutlined";
import AssignmentOutlined from "@mui/icons-material/AssignmentOutlined";
import RequestQuoteOutlined from "@mui/icons-material/RequestQuoteOutlined";
import CampaignOutlined from "@mui/icons-material/CampaignOutlined";
import { getAdvertisementAccess } from "../../shared/lib/advertisement-features";

// Shared by the desktop sidebar and the mobile menu.
export const navigationItems = [
  {
    id: "home",
    items: [
      {
        path: "/",
        label: "menu.home_page",
        icon: RouteOutlined,
        tooltip: "ui.map_routes_tooltip",
      },
    ],
  },
  {
    id: "leads",
    label: "menu.leads",
    items: [
      {
        path: "/active-leads",
        label: "menu.active_leads",
        icon: LocalShippingOutlined,
        tooltip: "ui.active_leads_tooltip",
      },
      {
        path: "/history-leads",
        label: "menu.lead_history",
        icon: HistoryOutlined,
        tooltip: "ui.lead_history_tooltip",
      },
    ],
  },
  {
    id: "finances",
    label: "menu.finances",
    feature: "factoring",
    items: [
      {
        path: "/factorings",
        label: "menu.factorings",
        icon: AccountBalanceOutlined,
        tooltip: "ui.factorings_tooltip",
      },
      {
        path: "/factoring-lines",
        label: "menu.factoring_companies",
        icon: HandshakeOutlined,
        tooltip: "ui.factoring_lines_tooltip",
      },
    ],
  },
  {
    id: "catalog",
    label: "menu.catalog",
    items: [
      {
        path: "/customers",
        label: "menu.customers",
        icon: GroupsOutlined,
        tooltip: "ui.customers_tooltip",
      },
      {
        path: "/drivers",
        label: "menu.drivers",
        icon: DriveEtaOutlined,
        tooltip: "ui.drivers_tooltip",
      },
      {
        path: "/handbook",
        label: "menu.commodity_directory",
        icon: LibraryBooksOutlined,
        tooltip: "menu.commodity_directory",
      },
    ],
  },
  {
    id: "auctions",
    label: "menu.auctions",
    feature: "tender",
    items: [
      {
        path: "/tender-applications",
        label: "menu.auction_requests",
        icon: AssignmentOutlined,
        tooltip: "ui.customer_auctions_tooltip",
      },
      {
        path: "/tender-forwarders",
        label: "menu.carrier_auctions",
        icon: RequestQuoteOutlined,
        tooltip: "ui.your_auctions_tooltip",
      },
    ],
  },
  {
    id: "advertisements",
    isVisible: (features) => getAdvertisementAccess(features).enabled,
    items: [
      {
        path: "/advertisements",
        label: "advertisements.heading",
        icon: CampaignOutlined,
        tooltip: "advertisements.description",
      },
    ],
  },
];

export const getVisibleNavigationItems = (features = {}) =>
  navigationItems.filter(
    (item) =>
      (!item.feature || features[item.feature] !== false) &&
      (!item.isVisible || item.isVisible(features)),
  );
