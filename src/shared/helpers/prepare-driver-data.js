const REQUIRED_FIELDS = ["person_fio", "person_phone", "email", "password"];
const ENTREPRENEUR_FIELDS = new Set([
  "company_name",
  "company_director_fio",
  "company_bin",
  "company_address",
  "registration_document",
  "registration_document_name",
  "employer_document",
  "employer_document_name",
]);

export const prepareDriverData = (data) => {
  const isIp = data.is_ip !== false;
  const isForeigner = data.is_foreigner === true;
  const requiredFields = new Set([
    ...REQUIRED_FIELDS,
    ...(isIp ? ["company_name", "company_bin", "company_address"] : []),
    ...(isForeigner
      ? ["person_document_number", "person_issue_country"]
      : ["person_iin", "person_document_issue_date", "person_document_issued_by"]),
  ]);
  return Object.fromEntries(
    Object.entries({ ...data, is_ip: isIp, is_foreigner: isForeigner }).filter(([key, value]) => {
      if (key === "confirm_password") return false;
      if (!isIp && ENTREPRENEUR_FIELDS.has(key)) {
        return false;
      }
      if (isForeigner && ["person_iin", "person_document_issue_date", "person_document_issued_by"].includes(key)) return false;
      if (!isForeigner && ["person_document_number", "person_issue_country"].includes(key)) return false;
      if (key === "registration_document_name" && !data.registration_document) return false;
      if (key === "employer_document_name" && !data.employer_document) return false;
      if (requiredFields.has(key)) {
        return true;
      }

      if (typeof value === "boolean") {
        return true;
      }

      return value != null && (typeof value !== "string" || value.trim() !== "");
    }),
  );
};
