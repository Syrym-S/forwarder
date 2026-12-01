import { Capacitor } from "@capacitor/core";
import { VIEWS } from "../const/leads/index.js";

export const getDefaultListView = () =>
  Capacitor.isNativePlatform() ? VIEWS.cards : VIEWS.table;
