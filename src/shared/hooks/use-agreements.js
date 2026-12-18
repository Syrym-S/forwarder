import { useEffect } from "react";
import { useAgreementsStore } from "../../app/store/agreements/agreements-store";

export function useAgreements() {
  const agreements = useAgreementsStore((state) => state.agreements);
  const isLoading = useAgreementsStore((state) => state.isLoading);
  const isLoaded = useAgreementsStore((state) => state.isLoaded);
  const error = useAgreementsStore((state) => state.error);
  const load = useAgreementsStore((state) => state.load);
  useEffect(() => { load(true); }, [load]);
  return { agreements, isLoading: isLoading || (!isLoaded && !error), error, reload: () => load(true) };
}
