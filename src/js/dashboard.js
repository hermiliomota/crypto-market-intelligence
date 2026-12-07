import { loadHeaderFooter } from "./modules/utils.mjs";

import {
  getTicker,
  getMarketTickers,
  getKlines,
} from "./modules/binanceApi.mjs";

import { getGlobalMarketData } from "./modules/coinGeckoApi.mjs";

async function testAPIs() {
  const tests = [
    {
      name: "Binance Bitcoin",
      request: () => getTicker("BTCUSDT"),
    },
    {
      name: "Binance Market",
      request: () => getMarketTickers(),
    },
    {
      name: "Binance Historical Data",
      request: () => getKlines("BTCUSDT", "1h", 10),
    },
    {
      name: "CoinGecko Global Market",
      request: () => getGlobalMarketData(),
    },
  ];

  const results = await Promise.allSettled(tests.map((test) => test.request()));

  results.forEach((result, index) => {
    const name = tests[index].name;

    if (result.status === "fulfilled") {
      console.log(`${name}: SUCCESS`);
      console.log(result.value);
    } else {
      console.error(`${name}: FAILED`, result.reason);
    }
  });
}

loadHeaderFooter();
testAPIs();
