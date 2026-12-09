import {
  getPreferences,
  savePreferences,
  resetPreferences,
} from "./preferences.mjs";

export function initializePreferencesUI() {
  const settingsButton = document.querySelector("#open-preferences");

  if (!settingsButton) return;

  if (document.querySelector("#preferences-dialog")) return;

  const dialog = document.createElement("dialog");

  dialog.id = "preferences-dialog";
  dialog.className = "preferences-dialog";

  dialog.setAttribute("aria-labelledby", "preferences-title");

  dialog.innerHTML = `
    <div class="preferences-heading">
      <h2 id="preferences-title">User Preferences</h2>

      <button
        type="button"
        id="close-preferences"
        class="preferences-close"
        aria-label="Close preferences"
      >&times;</button>
    </div>

    <p class="muted preferences-description">
      Customize your market monitoring experience.
    </p>

    <form id="preferences-form">
      <section class="preferences-section">
        <h3>Market Data Settings</h3>

        <label class="preferences-checkbox">
          <input type="checkbox" id="auto-refresh">
          Enable automatic refresh
        </label>

        <div class="filter-group">
          <label for="refresh-interval">
            Refresh interval
          </label>

          <select id="refresh-interval">
            <option value="30">30 seconds</option>
            <option value="60">1 minute</option>
            <option value="120">2 minutes</option>
            <option value="300">5 minutes</option>
          </select>
        </div>

        <p class="muted preferences-note">
          Automatic refresh pauses when this browser
          tab is not visible.
        </p>
      </section>

      <section class="preferences-section">
        <h3>Scanner Preferences</h3>

        <div class="filter-group">
          <label for="default-minimum-change">
            Default minimum price movement (%)
          </label>

          <input
            id="default-minimum-change"
            type="number"
            min="0"
            max="1000"
            step="0.5"
            required
          >
        </div>

        <div class="filter-group">
          <label for="default-sort">
            Default sorting
          </label>

          <select id="default-sort">
            <option value="absolute-change">
              Largest Movement
            </option>

            <option value="change-desc">
              Highest Change
            </option>

            <option value="change-asc">
              Lowest Change
            </option>

            <option value="price-desc">
              Highest Price
            </option>

            <option value="price-asc">
              Lowest Price
            </option>

            <option value="volume-desc">
              Highest Volume
            </option>

            <option value="symbol">
              Asset Symbol
            </option>
          </select>
        </div>
      </section>

      <p
        id="preferences-status"
        class="preferences-status"
        role="status"
      ></p>

      <div class="preferences-actions">
        <button
          type="button"
          id="reset-preferences"
          class="button-secondary"
        >
          Reset Defaults
        </button>

        <button type="submit" class="button">
          Save Preferences
        </button>
      </div>
    </form>

    <p class="muted preferences-note">
      Preferences are stored locally in your browser.
    </p>
  `;

  document.body.appendChild(dialog);

  const form = dialog.querySelector("#preferences-form");

  const autoRefresh = dialog.querySelector("#auto-refresh");

  const refreshInterval = dialog.querySelector("#refresh-interval");

  const minimumChange = dialog.querySelector("#default-minimum-change");

  const sortBy = dialog.querySelector("#default-sort");

  const status = dialog.querySelector("#preferences-status");

  const closeButton = dialog.querySelector("#close-preferences");

  const resetButton = dialog.querySelector("#reset-preferences");

  function updateRefreshControl() {
    refreshInterval.disabled = !autoRefresh.checked;
  }

  function populateForm(preferences) {
    autoRefresh.checked = preferences.autoRefresh;

    refreshInterval.value = String(preferences.refreshInterval);

    minimumChange.value = String(preferences.minimumChange);

    sortBy.value = preferences.sortBy;

    updateRefreshControl();
  }

  settingsButton.addEventListener("click", () => {
    populateForm(getPreferences());

    status.textContent = "";
    status.className = "preferences-status";

    dialog.showModal();
  });

  closeButton.addEventListener("click", () => {
    dialog.close();
  });

  dialog.addEventListener("close", () => {
    settingsButton.focus();
  });

  autoRefresh.addEventListener("change", updateRefreshControl);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    try {
      savePreferences({
        autoRefresh: autoRefresh.checked,
        refreshInterval: Number(refreshInterval.value),
        minimumChange: Number(minimumChange.value),
        sortBy: sortBy.value,
      });

      status.className = "preferences-status positive";

      status.textContent = "Preferences saved successfully.";
    } catch (error) {
      console.error("Preferences:", error);

      status.className = "preferences-status negative";

      status.textContent = "Unable to save preferences. Please try again.";
    }
  });

  resetButton.addEventListener("click", () => {
    try {
      populateForm(resetPreferences());

      status.className = "preferences-status positive";

      status.textContent = "Default preferences restored.";
    } catch (error) {
      console.error("Preferences reset:", error);

      status.className = "preferences-status negative";

      status.textContent = "Unable to restore default preferences.";
    }
  });
}
