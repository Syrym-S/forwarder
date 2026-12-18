import { useEffect, useState } from "react";
import { useAgreementsStore } from "../../app/store/agreements/agreements-store";
import { getAgreementsApi } from "../../app/store/agreements/api";
import { collectAgreements } from "../lib/agreements";

export function useAgreements(role) {
  const agreements = useAgreementsStore((state) => state.agreements);
  const isLoading = useAgreementsStore((state) => state.isLoading);
  const isLoaded = useAgreementsStore((state) => state.isLoaded);
  const error = useAgreementsStore((state) => state.error);
  const load = useAgreementsStore((state) => state.load);
  const revision = useAgreementsStore((state) => state.revision);
  const [catalog, setCatalog] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => { if (!role) load(true); }, [load, role]);
  useEffect(() => {
    if (!role) return;
    let active = true;
    collectAgreements(getAgreementsApi, { role, per_page: 20 })
      .then((agreements) => {
        if (active) setCatalog({ role, revision, attempt, agreements, error: null });
      })
      .catch((error) => {
        if (active) setCatalog({ role, revision, attempt, agreements: [], error: error.response?.data?.message || error.message });
      });
    return () => { active = false; };
  }, [role, revision, attempt]);

  if (role) {
    const isCurrent = catalog?.role === role && catalog?.revision === revision && catalog?.attempt === attempt;
    return {
      agreements: isCurrent ? catalog.agreements : [],
      isLoading: !isCurrent,
      error: isCurrent ? catalog.error : null,
      reload: () => setAttempt((value) => value + 1),
    };
  }
  return { agreements, isLoading: isLoading || (!isLoaded && !error), error, reload: () => load(true) };
}
