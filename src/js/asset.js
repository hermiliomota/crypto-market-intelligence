import { loadHeaderFooter } from "./modules/utils.mjs";

import {
  getTicker,
  getKlines,
  getExchangeInfo,
} from "./modules/binanceApi.mjs";

import { isInWatchlist, toggleWatchlist } from "./modules/storage.mjs";

import { drawPriceChart } from "./modules/chartService.mjs";

const PERIODS = {
  "24h": { interval: "1h", limit: 24 },
  "7d": { interval: "1h", limit: 168 },
  "30d": { interval: "4h", limit: 180 },
  "90d": { interval: "1d", limit: 90 },
};

const params = new URLSearchParams(window.location.search);

const symbol = (params.get("symbol") || "BTCUSDT").trim().toUpperCase();

const assetTitle = document.querySelector("#asset-title");
const assetStatus = document.querySelector("#asset-status");
const assetContent = document.querySelector("#asset-content");

const watchlistButton = document.querySelector("#watchlist-toggle");

const canvas = document.querySelector("#price-chart");

const chartStatus = document.querySelector("#chart-status");

const chartSummary = document.querySelector("#chart-summary");

const periodButtons = document.querySelectorAll("[data-period]");

let currentCandles = [];
let activePeriod = "7d";
let chartRequestId = 0;

const priceFormatter = new Intl.NumberFormat("en-US", {
  maximumSignificantDigits: 10,
});

const volumeFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 2,
});

function formatPrice(value) {
  return `${priceFormatter.format(value)} USDT`;
}

function formatPercent(value) {
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}

function getChangeClass(value) {
  if (value > 0) return "positive";
  if (value < 0) return "negative";
  return "muted";
}

function setText(selector, value) {
  document.querySelector(selector).textContent = value;
}

function renderAsset(ticker, pair) {
  const assetName = `${pair.baseAsset} / ${pair.quoteAsset}`;

  assetTitle.textContent = assetName;

  document.title = `${assetName} | Crypto Market Intelligence`;

  setText("#asset-price", formatPrice(ticker.price));

  setText("#asset-high", formatPrice(ticker.high));

  setText("#asset-low", formatPrice(ticker.low));

  setText(
    "#asset-volume",
    `${volumeFormatter.format(ticker.quoteVolume)} USDT`
  );

  const changeElement = document.querySelector("#asset-change");

  changeElement.textContent = `${formatPercent(ticker.changePercent)} (24h)`;

  changeElement.className = getChangeClass(ticker.changePercent);

  const priceChangeElement = document.querySelector("#asset-price-change");

  priceChangeElement.textContent =
    `${ticker.priceChange > 0 ? "+" : ""}` + formatPrice(ticker.priceChange);

  priceChangeElement.className = getChangeClass(ticker.priceChange);

  assetContent.hidden = false;
}

function updateWatchlistButton() {
  const saved = isInWatchlist(symbol);

  watchlistButton.textContent = saved
    ? "★ Remove from Watchlist"
    : "☆ Add to Watchlist";

  watchlistButton.setAttribute("aria-pressed", String(saved));

  watchlistButton.classList.toggle("saved", saved);
}

function updatePeriodButtons() {
  periodButtons.forEach((button) => {
    const active = button.dataset.period === activePeriod;

    button.classList.toggle("active", active);

    button.setAttribute("aria-pressed", String(active));
  });
}

function renderChartSummary(candles) {
  const first = candles[0].close;
  const last = candles[candles.length - 1].close;

  const prices = candles.map((candle) => candle.close);

  const change = first > 0 ? ((last - first) / first) * 100 : 0;

  chartSummary.textContent =
    `First close: ${formatPrice(first)} | ` +
    `Latest close: ${formatPrice(last)} | ` +
    `Change: ${formatPercent(change)} | ` +
    `Highest close: ${formatPrice(Math.max(...prices))} | ` +
    `Lowest close: ${formatPrice(Math.min(...prices))} | ` +
    `${candles.length} data points | UTC`;
}

async function loadChart(period) {
  const settings = PERIODS[period];

  if (!settings) return;

  const requestId = ++chartRequestId;

  activePeriod = period;

  updatePeriodButtons();

  chartStatus.textContent = "Loading historical data...";
  chartSummary.textContent = "";

  currentCandles = [];
  canvas.hidden = true;

  try {
    const candles = await getKlines(symbol, settings.interval, settings.limit);

    if (requestId !== chartRequestId) return;

    currentCandles = candles.filter(
      (candle) =>
        Number.isFinite(candle.close) &&
        Number.isFinite(candle.time) &&
        candle.close > 0
    );

    if (currentCandles.length < 2) {
      throw new Error("Insufficient historical data.");
    }

    canvas.hidden = false;

    drawPriceChart(canvas, currentCandles);

    renderChartSummary(currentCandles);

    chartStatus.textContent = `Showing ${period.toUpperCase()} historical data.`;
  } catch (error) {
    if (requestId !== chartRequestId) return;

    console.error("Historical chart:", error);

    currentCandles = [];
    canvas.hidden = true;

    chartStatus.textContent =
      "Unable to load historical data. Please select a period to retry.";
  }
}

async function initializeAsset() {
  if (!/^[A-Z0-9]{1,30}USDT$/.test(symbol)) {
    assetStatus.textContent =
      "Invalid trading pair. Please select an asset from the Scanner.";

    return;
  }

  try {
    const pairs = await getExchangeInfo();

    const pair = pairs.find((item) => item.symbol === symbol);

    if (!pair) {
      assetStatus.textContent =
        "Trading pair not found. Please return to the Scanner.";

      return;
    }

    const ticker = await getTicker(symbol);

    renderAsset(ticker, pair);

    updateWatchlistButton();

    watchlistButton.disabled = false;

    assetStatus.textContent =
      `Source: Binance | Updated: ` +
      new Date(ticker.updatedAt).toLocaleString("en-GB");

    await loadChart(activePeriod);
  } catch (error) {
    console.error("Asset details:", error);

    assetStatus.textContent =
      "Unable to load asset details. Please refresh the page.";
  }
}

watchlistButton.addEventListener("click", () => {
  try {
    toggleWatchlist(symbol);
    updateWatchlistButton();
  } catch (error) {
    console.error("Watchlist:", error);

    assetStatus.textContent = "Unable to update the watchlist.";
  }
});

periodButtons.forEach((button) => {
  button.addEventListener("click", () => {
    loadChart(button.dataset.period);
  });
});

window.addEventListener("resize", () => {
  if (currentCandles.length > 1 && !canvas.hidden) {
    drawPriceChart(canvas, currentCandles);
  }
});

loadHeaderFooter();

initializeAsset();
