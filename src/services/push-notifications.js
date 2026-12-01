import { Capacitor, registerPlugin } from "@capacitor/core";
import { FirebaseMessaging } from "@capacitor-firebase/messaging";
import { PushNotifications } from "@capacitor/push-notifications";
import * as web from "./firebase.js";
import { createNativePushClient } from "./native-push-client.js";

const platform = Capacitor.getPlatform();
const isIOS = platform === "ios";
export const isNativePush = platform === "android" || isIOS;
const tokenKey = () => `forwarder.native.fcm.${window.APP_DATA?.mode || "production"}`;
let currentToken;
function rememberToken(token) {
  currentToken = token;
  try {
    if (token) localStorage.setItem(tokenKey(), token);
    else localStorage.removeItem(tokenKey());
  } catch { /* Keep the token in memory if storage is unavailable. */ }
}

async function getIOSToken() {
  try {
    return (await FirebaseMessaging.getToken()).token;
  } catch (error) {
    if (!/apns/i.test(error.message)) throw error;

    // APNs registration may still be in progress when the web app restores push.
    let resolveAPNs;
    const apnsReady = new Promise((resolve) => { resolveAPNs = resolve; });
    const listener = await FirebaseMessaging.addListener("apnsTokenReceived", () => resolveAPNs(true));
    const timer = setTimeout(() => resolveAPNs(false), 10000);
    try {
      if (!(await apnsReady)) throw error;
      return (await FirebaseMessaging.getToken()).token;
    } finally {
      clearTimeout(timer);
      await listener.remove();
    }
  }
}

const native = isIOS ? createNativePushClient({
  push: FirebaseMessaging,
  settings: {
    async setDeliveryEnabled({ enabled }) {
      if (!enabled) await FirebaseMessaging.removeAllDeliveredNotifications();
    },
  },
  getToken: getIOSToken,
  rememberToken,
}) : createNativePushClient({
  push: PushNotifications,
  settings: registerPlugin("ForwarderPush"),
  rememberToken,
});

export const getWebPushPermission = () => isNativePush ? native.permission() : web.getWebPushPermission();
export const refreshPushPermission = async () => {
  if (isNativePush) await native.refresh();
};
export const registerWebPush = (options) => isNativePush ? native.register(options) : web.registerWebPush(options);
export const setPushDeliveryEnabled = async (enabled) => {
  if (isNativePush) await native.setEnabled(enabled);
};
export function getSavedWebPushToken() {
  if (!isNativePush) return web.getSavedWebPushToken();
  try { return currentToken || localStorage.getItem(tokenKey()); }
  catch { return currentToken; }
}
export function forgetWebPushToken() {
  if (isNativePush) rememberToken(null);
  else web.forgetWebPushToken();
}
export async function listenWebPush(callback) {
  if (isIOS) {
    const listener = await FirebaseMessaging.addListener("notificationActionPerformed", (action) => callback?.(action.notification));
    return () => { listener.remove(); };
  }
  // Native service displays background messages without a running WebView.
  if (isNativePush) {
    const listener = await PushNotifications.addListener("pushNotificationActionPerformed", (action) => callback?.(action.notification));
    return () => { listener.remove(); };
  }
  return web.listenWebPush(callback);
}
