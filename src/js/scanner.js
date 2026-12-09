import { loadHeaderFooter } from "./modules/utils.mjs";
import { getMarketTickers } from "./modules/binanceApi.mjs";
import { DEFAULT_FILTERS, scanMarket } from "./modules/scannerService.mjs";
import { isInWatchlist, toggleWatchlist } from "./modules/storage.mjs";
import { getPreferences } from "./modules/preferences.mjs";
import { initializeAutoRefresh } from "./modules/refreshService.mjs";

const searchInput = document.querySelector("#search-asset");
const changeInput = document.querySelector("#minimum-change");
const directionInput = document.querySelector("#market-direction");
const volumeInput = document.querySelector("#minimum-volume");
const sortInput = document.querySelector("#sort-assets");

const resultsContainer = document.querySelector("#scanner-results");
const resultsCount = document.querySelector("#results-count");
const scannerStatus = document.querySelector("#scanner-status");

const refreshButton = document.querySelector("#refresh-scanner");
const resetButton = document.querySelector("#reset-filters");

let marketAssets = [];
let hasMarketData = false;

const priceFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 8,
});

const volumeFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 2,
});

function formatPercent(value) {
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}

function getChangeClass(value) {
  if (value > 0) return "positive";
  if (value < 0) return "negative";
  return "muted";
}

function getFilters() {
  return {
    search: searchInput.value,
    minimumChange: Number(changeInput.value),
    direction: directionInput.value,
    minimumVolume: Number(volumeInput.value),
    sortBy: sortInput.value,
  };
}

function createCell(value, className = "") {
  const cell = document.createElement("td");
  cell.textContent = value;
  cell.className = className;

  return cell;
}

function showMessage(message) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");

  cell.colSpan = 8;
  cell.className = "muted";
  cell.textContent = message;

  row.appendChild(cell);
  resultsContainer.replaceChildren(row);
}

function createWatchlistButton(symbol) {
  const button = document.createElement("button");

  button.type = "button";
  button.className = "favorite-button";

  function updateButton() {
    const saved = isInWatchlist(symbol);

    button.textContent = saved ? "★" : "☆";

    button.classList.toggle("saved", saved);

    button.setAttribute("aria-pressed", String(saved));

    button.setAttribute(
      "aria-label",
      saved ? `Remove ${symbol} from watchlist` : `Add ${symbol} to watchlist`
    );

    button.title = saved ? "Remove from Watchlist" : "Add to Watchlist";
  }

  button.addEventListener("click", () => {
    try {
      const saved = toggleWatchlist(symbol);

      updateButton();

      scannerStatus.textContent = saved
        ? `${symbol} added to your watchlist.`
        : `${symbol} removed from your watchlist.`;
    } catch (error) {
      console.error("Watchlist:", error);

      scannerStatus.textContent = "Unable to update your watchlist.";
    }
  });

  updateButton();

  return button;
}

function createAssetRow(asset) {
  const row = document.createElement("tr");

  const assetCell = createCell(asset.baseAsset || asset.symbol, "asset-link");

  const priceCell = createCell(priceFormatter.format(asset.price), "numeric");

  const changeCell = createCell(
    formatPercent(asset.changePercent),
    `numeric ${getChangeClass(asset.changePercent)}`
  );

  const highCell = createCell(priceFormatter.format(asset.high), "numeric");

  const lowCell = createCell(priceFormatter.format(asset.low), "numeric");

  const volumeCell = createCell(
    volumeFormatter.format(asset.quoteVolume),
    "numeric"
  );

  const detailsCell = document.createElement("td");
  const detailsLink = document.createElement("a");

  detailsLink.href = `/asset/?symbol=${encodeURIComponent(asset.symbol)}`;

  detailsLink.className = "details-link";
  detailsLink.textContent = "View";

  detailsLink.setAttribute("aria-label", `View details for ${asset.symbol}`);

  detailsCell.appendChild(detailsLink);

  const favoriteCell = document.createElement("td");

  favoriteCell.className = "favorite-cell";

  favoriteCell.appendChild(createWatchlistButton(asset.symbol));

  row.append(
    assetCell,
    priceCell,
    changeCell,
    highCell,
    lowCell,
    volumeCell,
    detailsCell,
    favoriteCell
  );

  return row;
}

function renderResults(assets) {
  resultsCount.textContent = `${assets.length} matching assets out of ${marketAssets.length}`;

  if (assets.length === 0) {
    showMessage("No assets match your current filters.");
    return;
  }

  const fragment = document.createDocumentFragment();

  assets.forEach((asset) => {
    fragment.appendChild(createAssetRow(asset));
  });

  resultsContainer.replaceChildren(fragment);
}

function applyFilters() {
  if (!hasMarketData) return;

  const filteredAssets = scanMarket(marketAssets, getFilters());

  renderResults(filteredAssets);
}

function resetFilters() {
  const preferences = getPreferences();

  searchInput.value = DEFAULT_FILTERS.search;

  changeInput.value = preferences.minimumChange;

  directionInput.value = DEFAULT_FILTERS.direction;

  volumeInput.value = DEFAULT_FILTERS.minimumVolume;

  sortInput.value = preferences.sortBy;

  applyFilters();
}

async function loadMarketData() {
  if (refreshButton.disabled) return;

  refreshButton.disabled = true;
  refreshButton.textContent = "Updating...";

  scannerStatus.textContent = "Requesting Binance market data...";

  try {
    marketAssets = await getMarketTickers();
    hasMarketData = true;

    applyFilters();

    scannerStatus.textContent =
      `Source: Binance | ${marketAssets.length} trading pairs | ` +
      `Fetched: ${new Date().toLocaleString("en-GB")}`;
  } catch (error) {
    console.error("Market Scanner:", error);

    if (hasMarketData) {
      scannerStatus.textContent =
        "Refresh failed. Displaying previously loaded market data.";
    } else {
      resultsCount.textContent = "Market data unavailable.";

      scannerStatus.textContent =
        "Unable to load market data. Please try again.";

      showMessage("Unable to retrieve cryptocurrency data.");
    }
  } finally {
    refreshButton.disabled = false;
    refreshButton.textContent = "Refresh Data";
  }
}

searchInput.addEventListener("input", applyFilters);
changeInput.addEventListener("input", applyFilters);
directionInput.addEventListener("change", applyFilters);
volumeInput.addEventListener("change", applyFilters);
sortInput.addEventListener("change", applyFilters);

resetButton.addEventListener("click", resetFilters);
refreshButton.addEventListener("click", loadMarketData);

window.addEventListener("storage", applyFilters);

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    applyFilters();
  }
});

window.addEventListener("preferenceschange", (event) => {
  changeInput.value = event.detail.minimumChange;
  sortInput.value = event.detail.sortBy;

  applyFilters();
});

window.addEventListener("storage", (event) => {
  if (event.key === "crypto-market-preferences" || event.key === null) {
    const preferences = getPreferences();

    changeInput.value = preferences.minimumChange;
    sortInput.value = preferences.sortBy;

    applyFilters();
  }
});

loadHeaderFooter();

resetFilters();
loadMarketData();

initializeAutoRefresh(loadMarketData);
