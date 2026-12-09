import { getPreferences } from "./preferences.mjs";

// Schedule market refreshes without overlapping API requests.
export function initializeAutoRefresh(refreshCallback) {
  let timer = null;
  let running = false;
  let disposed = false;

  function clearTimer() {
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
  }

  function scheduleRefresh() {
    clearTimer();

    const preferences = getPreferences();

    if (disposed || running || !preferences.autoRefresh || document.hidden) {
      return;
    }

    timer = window.setTimeout(
      executeRefresh,
      preferences.refreshInterval * 1000
    );
  }

  async function executeRefresh() {
    timer = null;

    if (disposed || running || document.hidden) {
      return;
    }

    running = true;

    try {
      await refreshCallback();
    } catch (error) {
      console.error("Automatic refresh failed:", error);
    } finally {
      running = false;
      scheduleRefresh();
    }
  }

  function handleStorageChange(event) {
    if (event.key === "crypto-market-preferences" || event.key === null) {
      scheduleRefresh();
    }
  }

  window.addEventListener("preferenceschange", scheduleRefresh);

  window.addEventListener("storage", handleStorageChange);

  document.addEventListener("visibilitychange", scheduleRefresh);

  window.addEventListener("pagehide", clearTimer);
  window.addEventListener("pageshow", scheduleRefresh);

  scheduleRefresh();

  return function dispose() {
    disposed = true;

    clearTimer();

    window.removeEventListener("preferenceschange", scheduleRefresh);

    window.removeEventListener("storage", handleStorageChange);

    document.removeEventListener("visibilitychange", scheduleRefresh);

    window.removeEventListener("pagehide", clearTimer);
    window.removeEventListener("pageshow", scheduleRefresh);
  };
}
