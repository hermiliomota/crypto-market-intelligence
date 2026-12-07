const BASE_URL = "https://api.binance.com/api/v3";

async function fetchBinance(endpoint) {
  const response = await fetch(`${BASE_URL}${endpoint}`);

  if (!response.ok) {
    throw new Error(`Binance API error: ${response.status}`);
  }

  return response.json();
}

function normalizeTicker(ticker) {
  return {
    symbol: ticker.symbol,
    price: Number(ticker.lastPrice),
    priceChange: Number(ticker.priceChange),
    changePercent: Number(ticker.priceChangePercent),
    high: Number(ticker.highPrice),
    low: Number(ticker.lowPrice),
    openPrice: Number(ticker.openPrice),
    volume: Number(ticker.volume),
    quoteVolume: Number(ticker.quoteVolume),
    trades: Number(ticker.count),
    updatedAt: ticker.closeTime,
  };
}

export async function getExchangeInfo() {
  const data = await fetchBinance("/exchangeInfo");

  return data.symbols.filter(
    (item) =>
      item.status === "TRADING" &&
      item.quoteAsset === "USDT" &&
      item.isSpotTradingAllowed
  );
}

export async function getMarketTickers() {
  const [tickers, pairs] = await Promise.all([
    fetchBinance("/ticker/24hr"),
    getExchangeInfo(),
  ]);

  const validPairs = new Map(pairs.map((pair) => [pair.symbol, pair]));

  return tickers
    .filter((ticker) => validPairs.has(ticker.symbol))
    .map((ticker) => ({
      ...normalizeTicker(ticker),
      baseAsset: validPairs.get(ticker.symbol).baseAsset,
      quoteAsset: "USDT",
    }));
}

export async function getTicker(symbol) {
  const ticker = await fetchBinance(
    `/ticker/24hr?symbol=${encodeURIComponent(symbol.toUpperCase())}`
  );

  return normalizeTicker(ticker);
}

export async function getKlines(symbol, interval = "1h", limit = 100) {
  const params = new URLSearchParams({
    symbol: symbol.toUpperCase(),
    interval,
    limit: String(limit),
  });

  const data = await fetchBinance(`/klines?${params}`);

  return data.map((candle) => ({
    time: candle[0],
    open: Number(candle[1]),
    high: Number(candle[2]),
    low: Number(candle[3]),
    close: Number(candle[4]),
    volume: Number(candle[5]),
    closeTime: candle[6],
  }));
}
