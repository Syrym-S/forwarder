import { useAppDataFeaturesStore } from "../../app/store/app-data-features/app-data-features-store";
import { getVisibleNavigationItems } from "./navigation-items";

export const useNavigationItems = () => {
  const loadedFeatures = useAppDataFeaturesStore((state) => state.features);
  return getVisibleNavigationItems(
    loadedFeatures ?? window.APP_DATA?.features ?? {},
  );
};
