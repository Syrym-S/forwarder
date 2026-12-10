import { useProfileStore } from "../../app/store/profile/profile-store.js";
import { getProfileUserAgreement, getUserAgreementState } from "../../services/user-agreement.js";
import UserAgreementRequiredDialog from "./user-agreement-required-dialog.jsx";

export default function UserAgreementGate() {
  const profile = useProfileStore((state) => state.profileData);
  const accept = useProfileStore((state) => state.acceptUserAgreement);
  const saving = useProfileStore((state) => state.isUserAgreementSaving);
  const saveError = useProfileStore((state) => state.userAgreementSaveError);
  const agreement = getUserAgreementState(getProfileUserAgreement(profile));

  if (!agreement.requiresAcceptance) return null;

  return <UserAgreementRequiredDialog onAccept={accept} saving={saving} saveError={saveError} />;
}
