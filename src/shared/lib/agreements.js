export const MAX_AGREEMENT_FILE_SIZE = 30 * 1024 * 1024;

export function getAgreementRoles(features) {
  return [
    ...(features?.agreements_required_customer_forwarder !== false
      ? ["customer"]
      : []),
    ...(features?.agreements_required_forwarder_driver !== false
      ? ["driver"]
      : []),
  ];
}

export function isAgreementsEnabled(features) {
  return (
    features?.agreements_required !== false &&
    getAgreementRoles(features).length > 0
  );
}

/** @typedef {{withdrew_at: string|null, account_id: string, is_me: boolean, status: string|null}} AgreementParticipant */

export function normalizeAgreement(agreement) {
  return {
    ...agreement,
    is_signable: agreement.is_signable === true,
    sign_url: agreement.sign_url ?? null,
    withdrew_at: agreement.withdrew_at ?? null,
    participants: (agreement.participants ?? []).map((participant) => ({
      ...participant,
      withdrew_at: participant.withdrew_at ?? null,
    })),
  };
}

export function getAgreementTitle(agreement, t, language) {
  const title = agreement?.title?.trim() || t("agreements.document_title");
  const participants = (agreement?.participants ?? [])
    .filter((participant) => !participant.is_me)
    .map((participant) =>
      getAgreementPartyDetails(participant).name?.trim() || t("ui.unnamed"),
    );
  if (!participants.length) return title;
  return t("agreements.title_with_participants", {
    title,
    participants: new Intl.ListFormat(language, {
      style: "long",
      type: "conjunction",
    }).format(participants),
  });
}

export function getAgreementStatus(agreement) {
  if (
    !agreement.is_active ||
    agreement.withdrew_at ||
    agreement.participants?.some((participant) => participant.withdrew_at)
  ) {
    return "inactive";
  }
  return ["active", "pending", "denied"].includes(agreement.status)
    ? agreement.status
    : "pending";
}

export function getAgreementCloseMode(agreement) {
  const confirmedStatus = agreement?.is_signable ? "signed" : "accepted";
  const participants = agreement?.participants ?? [];
  const me = participants.find((participant) => participant.is_me);
  const hasConfirmedCounterparty = participants.some(
    (participant) =>
      !participant.is_me &&
      participant.status === confirmedStatus &&
      !participant.withdrew_at,
  );
  return me?.status === confirmedStatus && hasConfirmedCounterparty
    ? "leave"
    : "cancel";
}

export function getAgreementPermissions(agreement) {
  const isSignable = agreement?.is_signable === true;
  const confirmedStatus = isSignable ? "signed" : "accepted";
  const me = agreement?.participants?.find((participant) => participant.is_me);
  const hasConfirmedCounterparty = agreement?.participants?.some(
    (participant) =>
      !participant.is_me &&
      participant.status === confirmedStatus &&
      !participant.withdrew_at,
  );
  const isOpen =
    Boolean(agreement?.is_active) &&
    getAgreementStatus(agreement) !== "inactive";
  return {
    canRespond:
      isOpen &&
      !isSignable &&
      Boolean(me) &&
      !me.owner &&
      me.status == null &&
      !me.withdrew_at,
    canSign:
      isOpen &&
      isSignable &&
      agreement.status === "pending" &&
      Boolean(me) &&
      me.status !== "signed" &&
      !me.withdrew_at,
    canEdit:
      isOpen &&
      Boolean(me?.owner) &&
      (!isSignable || !hasConfirmedCounterparty) &&
      (agreement.status === "denied" ||
        (agreement.status === "pending" && !hasConfirmedCounterparty)),
    canLeave: isOpen && Boolean(me) && !me.withdrew_at,
  };
}

export function getAgreementSignUrl(agreement) {
  if (typeof agreement?.sign_url !== "string") return null;
  try {
    const url = new URL(agreement.sign_url);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export function getAgreementsForAccount(agreements, account) {
  // Driver lists/search return an authoritative summary, including an explicit null.
  if (
    account &&
    Object.hasOwn(account, "agreement") &&
    account.agreement !== undefined
  ) {
    return account.agreement?.status === "active" ? [account.agreement] : [];
  }
  const accountId = account?.account_id ?? account?.id;
  if (accountId == null) return [];
  return agreements.filter((agreement) => {
    if (getAgreementStatus(agreement) !== "active") return false;
    const confirmedStatus = agreement.is_signable ? "signed" : "accepted";
    const me = agreement.participants.find((participant) => participant.is_me);
    return (
      me?.status === confirmedStatus &&
      !me.withdrew_at &&
      agreement.participants.some(
        (participant) =>
          !participant.is_me &&
          String(participant.account_id) === String(accountId) &&
          participant.status === confirmedStatus &&
          !participant.withdrew_at,
      )
    );
  });
}

export function getAgreementPartyDetails(party = {}) {
  const companyName =
    party.company_name || party.companyName || party.company?.name || "";
  const bin =
    party.company_bin ||
    party.bin ||
    party.companyBin ||
    party.company?.bin ||
    "";
  const fio = party.person_fio || party.fio || party.personFio || party.person?.fio || "";
  const iin = party.person_iin || party.iin || party.personIin || party.person?.iin || "";
  const phone = party.person_phone || party.phone || party.personPhone || party.person?.phone || "";
  const email = party.email || party.personEmail || party.person?.email || "";
  const persons = Array.isArray(party.persons) ? party.persons : [];
  const contacts = [{ fio, phone, email }, ...persons.map((person) => ({
    fio: person?.person_fio || person?.fio || "",
    phone: person?.person_phone || person?.phone || "",
    email: person?.email || "",
  }))].filter(
    (person) => person && (person.fio || person.phone || person.email),
  );
  const uniqueContacts = contacts.filter(
    (person, index) =>
      contacts.findIndex(
        (item) =>
          item.fio === person.fio &&
          item.phone === person.phone &&
          item.email === person.email,
      ) === index,
  );
  return {
    name: companyName || party.name || fio,
    address: party.company_address || "",
    bin,
    iin,
    isPerson:
      !companyName &&
      !bin &&
      Boolean(
        fio || iin || ["individual", "person", "physical"].includes(party.type),
      ),
    contacts: uniqueContacts,
  };
}

export async function validateAgreementFile(file) {
  if (!file) return "file_required";
  if (
    !/\.pdf$/i.test(file.name) ||
    (file.type &&
      !["application/pdf", "application/octet-stream"].includes(file.type))
  ) {
    return "file_format";
  }
  if (file.size > MAX_AGREEMENT_FILE_SIZE) return "file_size";
  if (file.size === 0) return "file_empty";
  const header = await file.slice(0, 1024).text();
  return header.includes("%PDF-") ? null : "file_format";
}

// Fetch all pages so selectors also show contracts beyond the first page.
export async function collectAgreements(
  fetchPage,
  { per_page = 100, ...params } = {},
) {
  const agreements = new Map();
  for (let page = 1; ; page += 1) {
    const response = await fetchPage({ ...params, page, per_page });
    const results = response.results ?? [];
    const previousSize = agreements.size;
    results.forEach((agreement) =>
      agreements.set(String(agreement.id), normalizeAgreement(agreement)),
    );
    if (
      results.length < per_page ||
      agreements.size === previousSize ||
      (Number(response.count) > 0 && agreements.size >= Number(response.count))
    )
      break;
  }
  return [...agreements.values()];
}
