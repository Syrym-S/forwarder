export function getProfileUserAgreement(profile) {
  return profile?.user_agreement ?? profile?.userAgreement ?? profile?.agreement ?? null;
}

export function getUserAgreementState(agreement) {
  const versionId = Number.isInteger(agreement?.version_id) && agreement.version_id > 0
    ? agreement.version_id
    : null;

  return {
    requiresAcceptance: agreement?.is_actual === false,
    isActual: agreement?.is_actual === true,
    accepted: Boolean(versionId && (agreement?.accepted_at || agreement?.is_actual === true)),
    versionId,
    versionName: agreement?.public_version_name || null,
    acceptedAt: agreement?.accepted_at || null,
  };
}

// A failed profile refresh must not send a second acceptance on retry.
export function createUserAgreementAcceptance({ save, refresh, isActual }) {
  let savedVersionId = null;
  let pending = null;
  let pendingVersionId = null;

  return function accept(versionId) {
    if (!Number.isInteger(versionId) || versionId <= 0) {
      return Promise.reject(new Error("Invalid agreement version"));
    }
    if (pending) {
      return pendingVersionId === versionId
        ? pending
        : Promise.reject(new Error("Another agreement acceptance is in progress"));
    }

    pendingVersionId = versionId;
    pending = (async () => {
      if (savedVersionId !== versionId) {
        await save(versionId);
        savedVersionId = versionId;
      }
      const profile = await refresh();
      if (!isActual(profile, versionId)) throw new Error("Agreement acceptance is not confirmed by the profile");
      savedVersionId = null;
      return profile;
    })().finally(() => {
      pending = null;
      pendingVersionId = null;
    });

    return pending;
  };
}
