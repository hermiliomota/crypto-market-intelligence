const PREFERENCES_KEY = "crypto-market-preferences";

export const DEFAULT_PREFERENCES = Object.freeze({
  autoRefresh: false,
  refreshInterval: 60,
  minimumChange: 5,
  sortBy: "absolute-change",
});

const VALID_INTERVALS = [30, 60, 120, 300];

const VALID_SORT_OPTIONS = [
  "absolute-change",
  "change-desc",
  "change-asc",
  "price-desc",
  "price-asc",
  "volume-desc",
  "symbol",
];

// Validate stored preferences before using them.
export function normalizePreferences(preferences) {
  const values = preferences || {};

  const refreshInterval = Number(values.refreshInterval);
  const minimumChange = Number(values.minimumChange);

  return {
    autoRefresh: values.autoRefresh === true,

    refreshInterval: VALID_INTERVALS.includes(refreshInterval)
      ? refreshInterval
      : DEFAULT_PREFERENCES.refreshInterval,

    minimumChange:
      Number.isFinite(minimumChange) &&
      minimumChange >= 0 &&
      minimumChange <= 1000
        ? minimumChange
        : DEFAULT_PREFERENCES.minimumChange,

    sortBy: VALID_SORT_OPTIONS.includes(values.sortBy)
      ? values.sortBy
      : DEFAULT_PREFERENCES.sortBy,
  };
}

export function getPreferences() {
  try {
    const stored = JSON.parse(localStorage.getItem(PREFERENCES_KEY) || "{}");

    return normalizePreferences(stored);
  } catch (error) {
    console.error("Unable to read preferences:", error);

    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(preferences) {
  const normalized = normalizePreferences(preferences);

  localStorage.setItem(PREFERENCES_KEY, JSON.stringify(normalized));

  window.dispatchEvent(
    new CustomEvent("preferenceschange", {
      detail: normalized,
    })
  );

  return normalized;
}

export function resetPreferences() {
  return savePreferences(DEFAULT_PREFERENCES);
}
