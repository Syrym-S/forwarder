import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import { NOTIFICATION_TYPE } from "../const/notification-types";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ContentPasteOutlinedIcon from "@mui/icons-material/ContentPasteOutlined";
import RouteOutlinedIcon from "@mui/icons-material/RouteOutlined";
import FactoryOutlinedIcon from "@mui/icons-material/FactoryOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import { parserNotificationType } from "../helpers/notifications/parse-notification-type";

const RenderNotificationIcon = ({ type }) => {
  const { notification_type } = parserNotificationType(type);

  switch (notification_type) {
    case NOTIFICATION_TYPE.lead:
      return <RouteOutlinedIcon />;
    case NOTIFICATION_TYPE.shipping:
      return <LocalShippingOutlinedIcon />;
    case NOTIFICATION_TYPE.tender:
      return <ContentPasteOutlinedIcon />;
    case NOTIFICATION_TYPE.factor:
      return <FactoryOutlinedIcon />;
    case NOTIFICATION_TYPE.agreement:
      return <DescriptionOutlinedIcon />;
    default:
      return <NotificationsNoneOutlinedIcon />;
  }
};

export default RenderNotificationIcon;
