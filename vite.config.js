import { defineConfig } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  devtools: {
    apply: "serve",
  },

  server: {
    proxy: {
      "/api/coingecko": {
        target: "https://api.coingecko.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/coingecko/, "/api/v3"),
      },
    },
  },

  build: {
    rolldownOptions: {
      input: {
        dashboard: resolve(root, "index.html"),
        scanner: resolve(root, "scanner/index.html"),
        asset: resolve(root, "asset/index.html"),
        watchlist: resolve(root, "watchlist/index.html"),
      },
    },
  },
});
