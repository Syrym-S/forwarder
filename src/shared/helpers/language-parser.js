import { normalizeLanguageCode } from "./normalize-language-code.js";

const languageLocales = new Map([
  ["ru", "ru_RU"],
  ["en", "en_EN"],
  ["kk", "kk_KK"],
  ["es", "es_ES"],
  ["pt", "pt_PT"],
  ["tr", "tr_TR"],
  ["ar", "ar"],
  ["zh", "zh_CN"],
  ["uz", "uz_UZ"],
  ["ky", "ky_KG"],
  ["ka", "ka_GE"],
  ["fr", "fr_FR"],
  ["de", "de_DE"],
  ["tg", "tg_TJ"],
  ["ur", "ur_PK"],
  ["uk", "uk_UA"],
  ["be", "be_BY"],
]);

export const languageParser = (lang) => {
  return languageLocales.get(normalizeLanguageCode(lang)) || "ru_RU";
};
