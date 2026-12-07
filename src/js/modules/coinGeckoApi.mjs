const BASE_URL = "/api/coingecko";

async function fetchCoinGecko(endpoint) {
  const response = await fetch(`${BASE_URL}${endpoint}`);

  if (!response.ok) {
    throw new Error(`CoinGecko API error: ${response.status}`);
  }

  return response.json();
}

export async function getGlobalMarketData() {
  const response = await fetchCoinGecko("/global");
  const data = response.data;

  if (!data) {
    throw new Error("Global market data is unavailable.");
  }

  return {
    marketCap: data.total_market_cap.usd,
    totalVolume: data.total_volume.usd,
    bitcoinDominance: data.market_cap_percentage.btc,
    ethereumDominance: data.market_cap_percentage.eth,
    activeCryptocurrencies: data.active_cryptocurrencies,
    markets: data.markets,
    marketCapChange: data.market_cap_change_percentage_24h_usd,
    volumeChange: data.volume_change_percentage_24h_usd ?? null,
    updatedAt: data.updated_at * 1000,
  };
}
