import appI18n from "../../i18n/index.js";
export const initialProfileForm = {
  company_name: "",
  company_bin: "",
  company_address: "",
  company_account: "",
  company_bik: "",

  person_fio: "",
  person_phone: "",
  email: "",
  person_iin: "",

  current_password: "",
  new_password: "",
  new_password_confirm: "",

  person_document_number: "",
  person_issue_country: "",
  person_document_issue_date: "",
  person_document_issued_by: "",
};

function normalizeText(value) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, " ");
}

function onlyDigits(value) {
  return String(value ?? "").replace(/\D/g, "");
}

function normalizeProfileValue(value) {
  return String(value ?? "").trim();
}

function normalizeDigitsValue(value) {
  return String(value ?? "").replace(/\D/g, "");
}

export function mapProfileFromApi(profile) {
  return {
    company_name: profile?.company_name || "",
    company_bin: profile?.company_bin || "",
    company_address: profile?.company_address || "",
    company_account: profile?.company_account || "",
    company_bik: profile?.company_bik || "",

    person_fio: profile?.person_fio || "",
    person_phone: profile?.person_phone || "",
    email: profile?.email || "",
    person_iin: profile?.person_iin || "",

    current_password: "",
    new_password: "",
    new_password_confirm: "",

    person_document_number: profile?.person_document_number || "",
    person_issue_country: profile?.person_issue_country || "",
    person_document_issue_date: profile?.person_document_issue_date || "",
    person_document_issued_by: profile?.person_document_issued_by || "",

    avatar: profile?.avatar || "",
  };
}

export function mapProfileFormToChangedApi(form, initialForm) {
  const payload = {};

  const comparableFields = [
    "company_name",
    "company_address",
    "company_account",
    "company_bik",
    "person_fio",
    "person_phone",
    "email",
    "person_document_number",
    "person_issue_country",
    "person_document_issue_date",
    "person_document_issued_by",
  ];

  comparableFields.forEach((field) => {
    const nextValue = normalizeProfileValue(form[field]);
    const prevValue = normalizeProfileValue(initialForm?.[field]);

    if (nextValue && nextValue !== prevValue) {
      payload[field] = nextValue;
    }
  });

  const nextCompanyBin = normalizeDigitsValue(form.company_bin);
  const prevCompanyBin = normalizeDigitsValue(initialForm?.company_bin);

  if (nextCompanyBin && nextCompanyBin !== prevCompanyBin) {
    payload.company_bin = nextCompanyBin;
  }

  const nextPersonIin = normalizeDigitsValue(form.person_iin);
  const prevPersonIin = normalizeDigitsValue(initialForm?.person_iin);

  if (nextPersonIin && nextPersonIin !== prevPersonIin) {
    payload.person_iin = nextPersonIin;
  }

  const current_password = normalizeProfileValue(form.current_password);
  const new_password = normalizeProfileValue(form.new_password);
  const new_password_confirm = normalizeProfileValue(form.new_password_confirm);

  if (current_password || new_password || new_password_confirm) {
    payload.current_password = current_password;
    payload.new_password = new_password;
    payload.new_password_confirm = new_password_confirm;
  }

  return payload;
}

export function validateProfileForm(form) {
  const errors = {};

  const company_name = normalizeText(form.company_name);
  const company_bin = onlyDigits(form.company_bin);
  const company_address = normalizeText(form.company_address);
  const company_account = normalizeText(form.company_account).toUpperCase();
  const company_bik = normalizeText(form.company_bik);
  const email = normalizeText(form.email);
  const person_iin = onlyDigits(form.person_iin);
  const person_issue_country = normalizeText(form.person_issue_country);

  const current_password = String(form.current_password ?? "").trim();
  const new_password = String(form.new_password ?? "").trim();
  const new_password_confirm = String(form.new_password_confirm ?? "").trim();

  const wantsPasswordChange =
    current_password || new_password || new_password_confirm;

  if (company_name && (company_name.length < 2 || company_name.length > 100)) {
    errors.company_name = appI18n.t("ui.length_two_to_one_hundred");
  }

  if (company_bin && !/^\d{12}$/.test(company_bin)) {
    errors.company_bin = appI18n.t("ui.bin_twelve_digits");
  }

  if (
    company_address &&
    (company_address.length < 2 || company_address.length > 255)
  ) {
    errors.company_address = appI18n.t("ui.length_two_to_two_hundred_fifty_five");
  }

  if (company_account && !/^KZ[A-Z0-9]{18}$/i.test(company_account)) {
    errors.company_account = appI18n.t("ui.iban_format_hint");
  }

  if (company_bik && company_bik.length !== 8) {
    errors.company_bik = appI18n.t("ui.bic_eight_characters");
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = appI18n.t("ui.invalid_email");
  }

  if (person_iin && !/^\d{12}$/.test(person_iin)) {
    errors.person_iin = appI18n.t("ui.iin_twelve_digits");
  }

  if (person_issue_country && !/^[A-Z]{2}$/.test(person_issue_country)) {
    errors.person_issue_country = appI18n.t("ui.country_code_hint");
  }

  if (wantsPasswordChange) {
    if (!current_password) {
      errors.current_password = appI18n.t("ui.enter_current_password");
    }

    if (!new_password) {
      errors.new_password = appI18n.t("ui.enter_new_password");
    } else if (new_password.length < 6) {
      errors.new_password = appI18n.t("ui.minimum_six_characters");
    }

    if (!new_password_confirm) {
      errors.new_password_confirm = appI18n.t("ui.repeat_new_password");
    } else if (new_password_confirm !== new_password) {
      errors.new_password_confirm = appI18n.t("ui.passwords_do_not_match");
    }
  }

  return errors;
}
