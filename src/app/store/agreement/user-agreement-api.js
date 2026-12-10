import { api } from "../../client.js";

export async function acceptUserAgreementApi(versionId) {
  const response = await api.post(
    "/user-agreement/accept",
    { agreement_version_id: versionId },
    { withCredentials: true },
  );
  if (response.data?.error || response.data?.success === false) {
    throw new Error("Unable to save agreement acceptance");
  }
  return response.data;
}
