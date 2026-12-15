import { RouterProvider } from "react-router-dom";
import { router } from "./app/router/router";
import { AppInitializer } from "./app/router/app-init";
import { useEffect, useState } from "react";
import AgreementInfo from "./shared/ui/agreement-modal";
import { getContractStatusApi } from "./app/store/agreement/api";
import UserAgreementGate from "./components/user-agreement/user-agreement-gate";
import { searchCache } from "./shared/lib/search-cache.js";

import "./i18n";
import { useAppDataFeaturesStore } from "./app/store/app-data-features/app-data-features-store";

function App() {
  const [isContractSigned, setIsContractSigned] = useState(false);

  const featuresMobile = useAppDataFeaturesStore((state) => state.features);
  const getAppDataFeatures = useAppDataFeaturesStore(
    (state) => state.getAppDataFeatures,
  );
  useEffect(() => {
    const prune = () => searchCache.prune();
    const timer = setInterval(prune, 60 * 1000);
    window.addEventListener("focus", prune);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", prune);
    };
  }, []);

  const getContractStatus = async () => {
    try {
      const response = await getContractStatusApi();

      const data = response.data;

      setIsContractSigned(data.signed);
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getContractStatus();
    getAppDataFeatures();
  }, []);

  const contractRequired =
    !isContractSigned && featuresMobile?.contract_signing;

  return (
    <>
      {contractRequired ? (
        <AgreementInfo openModal />
      ) : (
        <>
          <RouterProvider router={router} />
          <AppInitializer />
        </>
      )}
      <UserAgreementGate />
    </>
  );
}

export default App;
