import { loadHeaderFooter } from "./modules/utils.mjs";
import { getMarketTickers } from "./modules/binanceApi.mjs";
import { getWatchlist, removeFromWatchlist } from "./modules/storage.mjs";
import { initializeAutoRefresh } from "./modules/refreshService.mjs";

const resultsContainer = document.querySelector("#watchlist-results");
const watchlistStatus = document.querySelector("#watchlist-status");
const emptySection = document.querySelector("#watchlist-empty");
const contentSection = document.querySelector("#watchlist-content");
const refreshButton = document.querySelector("#refresh-watchlist");

const trackedAssets = document.querySelector("#tracked-assets");
const gainersCount = document.querySelector("#watchlist-gainers");
const losersCount = document.querySelector("#watchlist-losers");

let marketData = new Map();
let hasMarketData = false;
let isLoading = false;

const priceFormatter = new Intl.NumberFormat("en-US", {
  maximumSignificantDigits: 10,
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

function createCell(value, className = "") {
  const cell = document.createElement("td");

  cell.textContent = value;
  cell.className = className;

  return cell;
}

function formatMarketValue(value, formatter) {
  return Number.isFinite(value) ? formatter.format(value) : "--";
}

function createWatchlistRow(symbol) {
  const asset = marketData.get(symbol);
  const row = document.createElement("tr");

  const assetCell = createCell(asset?.baseAsset || symbol, "asset-link");

  const priceCell = createCell(
    formatMarketValue(asset?.price, priceFormatter),
    "numeric"
  );

  const changeCell = createCell(
    Number.isFinite(asset?.changePercent)
      ? formatPercent(asset.changePercent)
      : "--",
    `numeric ${getChangeClass(asset?.changePercent)}`
  );

  const highCell = createCell(
    formatMarketValue(asset?.high, priceFormatter),
    "numeric"
  );

  const lowCell = createCell(
    formatMarketValue(asset?.low, priceFormatter),
    "numeric"
  );

  const volumeCell = createCell(
    formatMarketValue(asset?.quoteVolume, volumeFormatter),
    "numeric"
  );

  const actionsCell = document.createElement("td");
  const actions = document.createElement("div");

  actions.className = "watchlist-actions";

  const detailsLink = document.createElement("a");

  detailsLink.href = `/asset/?symbol=${encodeURIComponent(symbol)}`;
  detailsLink.className = "details-link";
  detailsLink.textContent = "View";

  detailsLink.setAttribute("aria-label", `View details for ${symbol}`);

  const removeButton = document.createElement("button");

  removeButton.type = "button";
  removeButton.className = "remove-watchlist-button";
  removeButton.textContent = "Remove";

  removeButton.setAttribute("aria-label", `Remove ${symbol} from watchlist`);

  removeButton.addEventListener("click", () => {
    try {
      removeFromWatchlist(symbol);

      renderWatchlist();

      watchlistStatus.textContent = `${symbol} removed from your watchlist.`;
    } catch (error) {
      console.error("Watchlist removal:", error);

      watchlistStatus.textContent =
        "Unable to remove the asset. Please try again.";
    }
  });

  actions.append(detailsLink, removeButton);
  actionsCell.appendChild(actions);

  row.append(
    assetCell,
    priceCell,
    changeCell,
    highCell,
    lowCell,
    volumeCell,
    actionsCell
  );

  return row;
}

function updateStatistics(symbols) {
  const assets = symbols
    .map((symbol) => marketData.get(symbol))
    .filter(Boolean);

  trackedAssets.textContent = symbols.length;

  if (!hasMarketData && symbols.length > 0) {
    gainersCount.textContent = "--";
    losersCount.textContent = "--";
    return;
  }

  gainersCount.textContent = assets.filter(
    (asset) => asset.changePercent > 0
  ).length;

  losersCount.textContent = assets.filter(
    (asset) => asset.changePercent < 0
  ).length;
}

function renderWatchlist() {
  const symbols = getWatchlist();

  updateStatistics(symbols);

  emptySection.hidden = symbols.length > 0;
  contentSection.hidden = symbols.length === 0;

  resultsContainer.replaceChildren();

  if (symbols.length === 0) {
    return;
  }

  const fragment = document.createDocumentFragment();

  symbols.forEach((symbol) => {
    fragment.appendChild(createWatchlistRow(symbol));
  });

  resultsContainer.appendChild(fragment);
}

async function loadWatchlist() {
  if (isLoading) return;

  renderWatchlist();

  if (getWatchlist().length === 0) {
    watchlistStatus.textContent = "No favorite assets saved.";
    return;
  }

  isLoading = true;

  refreshButton.disabled = true;
  refreshButton.textContent = "Updating...";

  watchlistStatus.textContent = "Requesting Binance market data...";

  try {
    const tickers = await getMarketTickers();

    marketData = new Map(tickers.map((asset) => [asset.symbol, asset]));

    hasMarketData = true;

    renderWatchlist();

    const symbols = getWatchlist();

    const unavailable = symbols.filter(
      (symbol) => !marketData.has(symbol)
    ).length;

    watchlistStatus.textContent =
      `Source: Binance | ${symbols.length} saved assets | ` +
      `Fetched: ${new Date().toLocaleString("en-GB")}` +
      (unavailable > 0 ? ` | ${unavailable} assets unavailable` : "");
  } catch (error) {
    console.error("Watchlist market data:", error);

    renderWatchlist();

    watchlistStatus.textContent = hasMarketData
      ? "Refresh failed. Displaying previously loaded market data."
      : "Market data unavailable. Your favorites are still saved.";
  } finally {
    isLoading = false;

    refreshButton.disabled = false;
    refreshButton.textContent = "Refresh Data";
  }
}

refreshButton.addEventListener("click", loadWatchlist);

window.addEventListener("storage", () => {
  renderWatchlist();
  loadWatchlist();
});

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    loadWatchlist();
  }
});

loadHeaderFooter();
loadWatchlist();

initializeAutoRefresh(loadWatchlist);
