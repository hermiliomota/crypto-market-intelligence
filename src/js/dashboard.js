import { loadHeaderFooter } from "./modules/utils.mjs";
import { getMarketTickers } from "./modules/binanceApi.mjs";
import { getGlobalMarketData } from "./modules/coinGeckoApi.mjs";
import { initializeAutoRefresh } from "./modules/refreshService.mjs";

const metricsContainer = document.querySelector("#global-metrics");
const gainersContainer = document.querySelector("#top-gainers");
const losersContainer = document.querySelector("#top-losers");
const globalStatus = document.querySelector("#global-status");
const marketStatus = document.querySelector("#market-status");
const refreshButton = document.querySelector("#refresh-dashboard");

const compactCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("en-US");

const priceFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 8,
});

function formatPercent(value) {
  if (!Number.isFinite(value)) {
    return "N/A";
  }

  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}

function getChangeClass(value) {
  if (value > 0) return "positive";
  if (value < 0) return "negative";
  return "muted";
}

function createMetricCard(label, value, description, color = "muted") {
  const card = document.createElement("article");
  card.className = "card metric-card";

  const heading = document.createElement("h2");
  heading.className = "metric-label";
  heading.textContent = label;

  const metricValue = document.createElement("p");
  metricValue.className = "metric-value numeric";
  metricValue.textContent = value;

  const detail = document.createElement("p");
  detail.className = `metric-description ${color}`;
  detail.textContent = description;

  card.append(heading, metricValue, detail);

  return card;
}

function renderGlobalMetrics(data) {
  const metrics = [
    {
      label: "Global Market Cap",
      value: compactCurrency.format(data.marketCap),
      description: `${formatPercent(data.marketCapChange)} (24h)`,
      color: getChangeClass(data.marketCapChange),
    },
    {
      label: "24h Trading Volume",
      value: compactCurrency.format(data.totalVolume),
      description: "Global trading volume",
    },
    {
      label: "Bitcoin Dominance",
      value: `${data.bitcoinDominance.toFixed(2)}%`,
      description: "Share of global market cap",
    },
    {
      label: "Active Cryptocurrencies",
      value: numberFormatter.format(data.activeCryptocurrencies),
      description: `${numberFormatter.format(data.markets)} markets`,
    },
  ];

  metricsContainer.replaceChildren(
    ...metrics.map((metric) =>
      createMetricCard(
        metric.label,
        metric.value,
        metric.description,
        metric.color
      )
    )
  );

  globalStatus.textContent = `Source: CoinGecko | Updated: ${new Date(
    data.updatedAt
  ).toLocaleString("en-GB")}`;
}

function renderMarketTable(container, assets) {
  container.replaceChildren();

  if (assets.length === 0) {
    showTableMessage(container, "No matching assets found.");
    return;
  }

  assets.forEach((asset) => {
    const row = document.createElement("tr");

    const assetCell = document.createElement("td");
    const link = document.createElement("a");

    link.href = `/asset/?symbol=${encodeURIComponent(asset.symbol)}`;
    link.className = "asset-link";
    link.textContent = asset.baseAsset;

    assetCell.appendChild(link);

    const priceCell = document.createElement("td");
    priceCell.className = "numeric";
    priceCell.textContent = priceFormatter.format(asset.price);

    const changeCell = document.createElement("td");
    changeCell.className = `numeric ${getChangeClass(asset.changePercent)}`;

    changeCell.textContent = formatPercent(asset.changePercent);

    row.append(assetCell, priceCell, changeCell);
    container.appendChild(row);
  });
}

function showTableMessage(container, message) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");

  cell.colSpan = 3;
  cell.className = "muted";
  cell.textContent = message;

  row.appendChild(cell);
  container.replaceChildren(row);
}

function renderMarketMovers(tickers) {
  const validTickers = tickers.filter(
    (ticker) =>
      Number.isFinite(ticker.changePercent) &&
      Number.isFinite(ticker.price) &&
      ticker.price > 0 &&
      ticker.quoteVolume > 0
  );

  const gainers = validTickers
    .filter((ticker) => ticker.changePercent > 0)
    .sort((a, b) => b.changePercent - a.changePercent)
    .slice(0, 10);

  const losers = validTickers
    .filter((ticker) => ticker.changePercent < 0)
    .sort((a, b) => a.changePercent - b.changePercent)
    .slice(0, 10);

  renderMarketTable(gainersContainer, gainers);
  renderMarketTable(losersContainer, losers);

  marketStatus.textContent = `Source: Binance | ${validTickers.length} trading pairs analyzed`;
}

async function loadGlobalMetrics() {
  globalStatus.textContent = "Updating global market data...";

  try {
    const data = await getGlobalMarketData();
    renderGlobalMetrics(data);
  } catch (error) {
    console.error("CoinGecko:", error);

    globalStatus.textContent =
      "Unable to load global market data. Please try again.";
  }
}

async function loadMarketMovers() {
  marketStatus.textContent = "Updating Binance market data...";

  try {
    const tickers = await getMarketTickers();
    renderMarketMovers(tickers);
  } catch (error) {
    console.error("Binance:", error);

    marketStatus.textContent = "Unable to load market data. Please try again.";

    showTableMessage(gainersContainer, "Data unavailable.");
    showTableMessage(losersContainer, "Data unavailable.");
  }
}

async function loadDashboard() {
  if (refreshButton.disabled) return;

  refreshButton.disabled = true;
  refreshButton.textContent = "Updating...";

  try {
    await Promise.allSettled([loadGlobalMetrics(), loadMarketMovers()]);
  } finally {
    refreshButton.disabled = false;
    refreshButton.textContent = "Refresh Data";
  }
}

refreshButton.addEventListener("click", loadDashboard);

loadHeaderFooter();
loadDashboard();

initializeAutoRefresh(loadDashboard);
