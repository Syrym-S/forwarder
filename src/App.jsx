import { RouterProvider } from "react-router-dom";
import { router } from "./app/router/router";
import { AppInitializer } from "./app/router/app-init";
import { useEffect, useState } from "react";
import AgreementInfo from "./shared/ui/agreement-modal";
import { getContractStatusApi } from "./app/store/agreement/api";
import { searchCache } from "./shared/lib/search-cache.js";

import "./i18n";

function App() {
  const [isContractSigned, setIsContractSigned] = useState(false);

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
      console.error(e);
    }
  };

  const features = window.APP_DATA?.features || {};

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getContractStatus();
  }, []);

  if (!isContractSigned && features.contract_signing)
    return <AgreementInfo openModal={!isContractSigned} />;

  return (
    <>
      <RouterProvider router={router} />
      <AppInitializer />
    </>
  );
}

export default App;
