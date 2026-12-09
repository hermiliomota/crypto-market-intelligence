# Crypto Market Intelligence

## Overview

Crypto Market Intelligence is a cryptocurrency market analysis web application developed as an individual final project for the WDD 330 - Web Frontend Development II course at Brigham Young University-Idaho.

The application provides market indicators, cryptocurrency screening, historical price analysis, and personalized watchlists using external market data.

## Project Links

- Live Website: https://crypto-market-intelligence-master.netlify.app/
- GitHub: https://github.com/hermiliomota/crypto-market-intelligence
- Trello: https://trello.com/b/FHEZE1nY

## Features

### Dashboard

- Global market capitalization and trading volume
- Bitcoin market dominance
- Active cryptocurrencies
- Top 10 gainers and losers

### Market Scanner

- Custom percentage change thresholds
- Market direction and trading volume filters
- Cryptocurrency search and sorting
- Navigation to individual asset details

### Asset Details

- Current price and 24-hour market statistics
- Historical price charts using HTML Canvas
- Selectable periods: 24H, 7D, 30D, and 90D

### Watchlist

- Add and remove favorite cryptocurrencies
- Persistent storage using localStorage
- Market statistics and duplicate prevention

### User Preferences

- Configurable automatic refresh intervals
- Persistent scanner threshold and sorting preferences
- Background tab refresh suspension
- Responsive settings dialog

## Technologies

- HTML5 and CSS3
- Vanilla JavaScript and ES Modules
- Fetch API and JSON
- HTML Canvas API
- Web Storage API
- Vite, ESLint, and Prettier
- Git, GitHub, and Netlify

## External APIs

| API              | Purpose                                                       |
| ---------------- | ------------------------------------------------------------- |
| Binance Spot API | Prices, trading pairs, market statistics, and historical data |
| CoinGecko API    | Global market capitalization, volume, and market dominance    |

## Project Architecture

| Module             | Responsibility               |
| ------------------ | ---------------------------- |
| binanceApi.mjs     | Binance API integration      |
| coinGeckoApi.mjs   | Global market data           |
| scannerService.mjs | Filtering and sorting        |
| chartService.mjs   | Historical chart rendering   |
| storage.mjs        | Watchlist persistence        |
| preferences.mjs    | User preferences             |
| preferencesUI.mjs  | Settings interface           |
| refreshService.mjs | Automatic data refresh       |
| utils.mjs          | Shared layout and navigation |

## Local Installation

```bash
git clone https://github.com/hermiliomota/crypto-market-intelligence.git
cd crypto-market-intelligence
npm install
npm run dev
```

## Development Commands

| Command        | Description               |
| -------------- | ------------------------- |
| npm run dev    | Start development server  |
| npm run build  | Generate production build |
| npm run lint   | Validate JavaScript       |
| npm run format | Format project files      |

## Testing and Validation

The application was tested locally and in the Netlify production environment.

| Feature                  | Local | Production |
| ------------------------ | ----: | ---------: |
| Asset Details and Charts |    18 |         10 |
| Watchlist                |    19 |         12 |
| Preferences and Refresh  |    20 |         12 |
| Total                    |    57 |         34 |

Final validation: December 9, 2026.

- 91 recorded manual functional checks passed.
- ESLint passed.
- Production build passed.
- 20 modules transformed.
- All four application pages compiled successfully.
- Build time: 230 ms.

## Development Progress

| Week | Deliverables                                                      |
| ---- | ----------------------------------------------------------------- |
| W05  | Project foundation, shared layout, API integration, and dashboard |
| W06  | Scanner, search, sorting, asset details, charts, and watchlist    |
| W07  | User preferences, automatic refresh, testing, and documentation   |

The application has reached its final academic development scope and is deployed on Netlify.

## Known Limitations

- Market data depends on external API availability.
- Preferences and watchlists are stored locally.
- Search is based on trading symbols and base asset identifiers.
- Market data is periodically refreshed rather than streamed.
- A comprehensive accessibility audit remains a future improvement.

## Future Improvements

- Enhanced loading and error recovery states
- Additional automated tests
- Cross-device synchronization
- Expanded cryptocurrency search

## Academic Information

**Student:** Hermilio dos Santos Mota

**Institution:** Brigham Young University-Idaho

**Course:** WDD 330 - Web Frontend Development II

**Project:** Individual Final Project - 2026

## Disclaimer

This application is intended for educational and informational purposes only. It does not provide financial or investment advice.
