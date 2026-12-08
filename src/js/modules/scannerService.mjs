export const DEFAULT_FILTERS = Object.freeze({
  search: "",
  minimumChange: 5,
  direction: "all",
  minimumVolume: 0,
  sortBy: "absolute-change",
});

export function filterAssets(assets, filters = {}) {
  const settings = { ...DEFAULT_FILTERS, ...filters };

  const search = settings.search.trim().toUpperCase();
  const minimumChange = Math.max(0, Number(settings.minimumChange) || 0);
  const minimumVolume = Math.max(0, Number(settings.minimumVolume) || 0);

  return assets.filter((asset) => {
    if (
      !Number.isFinite(asset.price) ||
      !Number.isFinite(asset.changePercent) ||
      !Number.isFinite(asset.quoteVolume) ||
      asset.price <= 0 ||
      asset.quoteVolume <= 0
    ) {
      return false;
    }

    const matchesSearch =
      asset.symbol.toUpperCase().includes(search) ||
      (asset.baseAsset || "").toUpperCase().includes(search);

    const matchesChange = Math.abs(asset.changePercent) >= minimumChange;

    const matchesVolume = asset.quoteVolume >= minimumVolume;

    const matchesDirection =
      settings.direction === "all" ||
      (settings.direction === "gainers" && asset.changePercent > 0) ||
      (settings.direction === "losers" && asset.changePercent < 0);

    return matchesSearch && matchesChange && matchesVolume && matchesDirection;
  });
}

export function sortAssets(assets, sortBy = "absolute-change") {
  const comparators = {
    "absolute-change": (a, b) =>
      Math.abs(b.changePercent) - Math.abs(a.changePercent),

    "change-desc": (a, b) => b.changePercent - a.changePercent,

    "change-asc": (a, b) => a.changePercent - b.changePercent,

    "price-desc": (a, b) => b.price - a.price,

    "price-asc": (a, b) => a.price - b.price,

    "volume-desc": (a, b) => b.quoteVolume - a.quoteVolume,

    symbol: (a, b) => a.symbol.localeCompare(b.symbol),
  };

  const comparator = comparators[sortBy] || comparators["absolute-change"];

  return [...assets].sort(comparator);
}

export function scanMarket(assets, filters = {}) {
  const settings = { ...DEFAULT_FILTERS, ...filters };

  const filteredAssets = filterAssets(assets, settings);

  return sortAssets(filteredAssets, settings.sortBy);
}
