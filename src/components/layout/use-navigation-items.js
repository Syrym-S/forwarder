import { getVisibleNavigationItems } from "./navigation-items";

export const useNavigationItems = () => {
  // const loadedFeatures = useAppDataFeaturesStore((state) => state.features);
  return getVisibleNavigationItems(window.APP_DATA?.features ?? {});
};
