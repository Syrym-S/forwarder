// Keep the backend ordering explicit and testable without browser/Firebase credentials.
export function createWebPushManager({
  register, saveToken, removeToken, readProfile, updateProfile,
  permission, savedToken, forgetToken, setDeliveryEnabled = async () => {},
}) {
  let permissionRequested = false;
  let enableAfterPermission = false;

  async function activate(token) {
    await saveToken(token);
    // Only commit the preference after the notification service has accepted the token.
    try {
      await updateProfile(true);
      await setDeliveryEnabled(true);
    } catch (error) {
      // Keep the cached token if rollback fails so logout can still remove this device.
      await removeToken(token).catch(() => {});
      throw error;
    }
    enableAfterPermission = false;
  }

  return {
    async restore({ requestPermission = false } = {}) {
      const profile = await readProfile();
      if (profile.pushEnabled !== true || permission() !== "granted") await setDeliveryEnabled(false);
      if (requestPermission && permission() === "default" && !permissionRequested) {
        permissionRequested = true;
        enableAfterPermission = true;
      }
      if (permission() === "denied") enableAfterPermission = false;
      if (enableAfterPermission) {
        // Retry registration/profile failures after consent, even though permission is now granted.
        const token = await register({ requestPermission: true });
        if (!token) {
          enableAfterPermission = false;
          return profile;
        }
        await activate(token);
        return { ...profile, pushEnabled: true };
      }
      if (profile.pushEnabled === true && permission() === "granted") {
        const token = await register({ requestPermission: false });
        if (token) {
          await saveToken(token);
          await setDeliveryEnabled(true);
        }
      }
      return profile;
    },
    async enable() {
      const token = await register();
      if (!token) throw new Error("web_push_permission_required");
      await activate(token);
    },
    async disable() {
      // Backend removes all devices atomically; a 502 must leave the checkbox unchanged.
      await updateProfile(false);
      await setDeliveryEnabled(false);
      forgetToken();
      enableAfterPermission = false;
    },
    async logout() {
      let token = savedToken();
      if (!token && permission() === "granted") {
        const profile = await readProfile();
        if (profile.pushEnabled === true) token = await register({ requestPermission: false });
      }
      if (token) await removeToken(token);
      await setDeliveryEnabled(false);
      forgetToken();
      enableAfterPermission = false;
    },
  };
}
