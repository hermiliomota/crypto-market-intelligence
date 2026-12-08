const WATCHLIST_KEY = "crypto-market-watchlist";

export function getWatchlist() {
  try {
    const stored = JSON.parse(localStorage.getItem(WATCHLIST_KEY) || "[]");

    if (!Array.isArray(stored)) {
      return [];
    }

    return [
      ...new Set(
        stored.filter(
          (symbol) =>
            typeof symbol === "string" && /^[A-Z0-9]{1,30}USDT$/.test(symbol)
        )
      ),
    ];
  } catch (error) {
    console.error("Unable to read watchlist:", error);
    return [];
  }
}

function saveWatchlist(watchlist) {
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
}

export function isInWatchlist(symbol) {
  return getWatchlist().includes(symbol.toUpperCase());
}

export function addToWatchlist(symbol) {
  const normalizedSymbol = symbol.toUpperCase();

  if (!/^[A-Z0-9]{1,30}USDT$/.test(normalizedSymbol)) {
    throw new Error("Invalid watchlist symbol.");
  }

  const watchlist = getWatchlist();

  if (!watchlist.includes(normalizedSymbol)) {
    watchlist.push(normalizedSymbol);
    saveWatchlist(watchlist);
  }

  return watchlist;
}

export function removeFromWatchlist(symbol) {
  const watchlist = getWatchlist().filter(
    (item) => item !== symbol.toUpperCase()
  );

  saveWatchlist(watchlist);

  return watchlist;
}

export function toggleWatchlist(symbol) {
  if (isInWatchlist(symbol)) {
    removeFromWatchlist(symbol);
    return false;
  }

  addToWatchlist(symbol);
  return true;
}
