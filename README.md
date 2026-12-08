# Crypto Market Intelligence

## Project Overview

Crypto Market Intelligence is a cryptocurrency market analysis web application developed for the WDD 330 - Web Frontend Development II course at BYU-Idaho.

The application provides global cryptocurrency market indicators, advanced market scanning, individual asset analysis, historical price visualization, and a personalized watchlist using data from external APIs.

## Project Links

- Live Website: https://crypto-market-intelligence-master.netlify.app/
- GitHub Repository: https://github.com/hermiliomota/crypto-market-intelligence
- Project Management: https://trello.com/b/FHEZE1nY

## Application Pages

| Page          | Description                                               |
| ------------- | --------------------------------------------------------- |
| Dashboard     | Global market indicators and top cryptocurrency movers    |
| Scanner       | Advanced market filtering, searching, and sorting         |
| Asset Details | Individual asset statistics and historical price charts   |
| Watchlist     | Personalized collection of favorite cryptocurrency assets |

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- ES Modules
- HTML Canvas API
- Web Storage API (localStorage)
- Fetch API
- Vite
- ESLint
- Prettier
- Git and GitHub
- Netlify

## External APIs

### Binance Spot API

- Cryptocurrency prices
- 24-hour price changes
- Trading volume
- Trading pair information
- Daily high and low prices
- Historical candlestick data

### CoinGecko API

- Global market capitalization
- Global trading volume
- Bitcoin market dominance
- Active cryptocurrencies

## Implemented Features - Week 05

- Modular project architecture
- Responsive navigation
- Shared dynamic header and footer
- Dark financial dashboard interface
- Binance and CoinGecko API integration
- Global market indicators
- Top 10 cryptocurrency gainers
- Top 10 cryptocurrency losers
- Manual data refresh
- Independent API error handling
- Development and production proxy configuration

## Implemented Features - Week 06

### Market Scanner

- Absolute 24-hour price movement filtering
- Custom percentage change thresholds
- Gainers and losers filtering
- Minimum trading volume filtering
- Combined market filters
- Asset symbol search
- Sorting by price, percentage change, volume, and symbol
- Manual market data refresh
- Empty results handling
- Navigation to individual asset details

### Asset Details

- Dynamic asset selection using URL parameters
- Current cryptocurrency price
- Signed 24-hour percentage change
- Daily high and low prices
- Trading volume
- Absolute price change
- Invalid trading pair handling
- Watchlist integration

### Historical Price Charts

- Historical market data from Binance
- Native HTML Canvas chart rendering
- Selectable time ranges: 24H, 7D, 30D, and 90D
- Responsive chart visualization
- Historical closing prices
- UTC time labels
- Textual chart summary
- Historical data error handling

### Personal Watchlist

- Add and remove favorite assets
- Scanner and Asset Details integration
- Persistent browser storage
- Duplicate prevention
- Current market prices and statistics
- Tracked assets counter
- Gainers and losers counters
- Manual market data refresh
- Synchronization between application pages
- Empty watchlist handling
- Favorite preservation during API failures

## Project Architecture

The application uses a modular architecture to separate user interface logic, API communication, data processing, chart rendering, and persistent storage.

### Main JavaScript Modules

| Module             | Responsibility                                   |
| ------------------ | ------------------------------------------------ |
| binanceApi.mjs     | Binance API communication and data normalization |
| coinGeckoApi.mjs   | Global cryptocurrency market data                |
| scannerService.mjs | Market filtering and sorting                     |
| chartService.mjs   | Historical chart rendering                       |
| storage.mjs        | Persistent watchlist management                  |
| utils.mjs          | Shared layout and navigation utilities           |

## Local Installation

Clone the repository:

```bash
git clone https://github.com/hermiliomota/crypto-market-intelligence.git
cd crypto-market-intelligence
npm install
npm run dev
```

Open the local development URL displayed in the terminal.

## Development Commands

| Command              | Description               |
| -------------------- | ------------------------- |
| npm run dev          | Start development server  |
| npm run build        | Generate production build |
| npm run lint         | Check JavaScript code     |
| npm run format       | Format project files      |
| npm run format:check | Check project formatting  |

## Testing and Validation

The application has been tested locally and in the Netlify production environment.

### Week 06 Validation

- Scanner filtering and sorting tests
- Independent JavaScript scanner service tests
- 18 local Asset Details and Historical Chart checks
- 10 production Asset Details and Historical Chart checks
- 19 local Watchlist checks
- 12 production Watchlist checks
- ESLint validation
- Successful production builds
- Responsive layout testing
- Browser storage persistence testing
- API error handling tests

## Known Limitations

- Market data depends on external API availability.
- API rate limits and regional restrictions may affect data access.
- Historical data availability depends on the asset listing date.
- The latest historical candle may still be forming.
- Favorites are stored locally in the current browser.
- Watchlists are not synchronized across different devices.
- Scanner search uses trading symbols and base asset identifiers rather than full cryptocurrency names.
- Intermittent API connectivity issues may require a manual refresh.

## Planned Features - Week 07

- User preferences and refresh settings
- Improved loading and error states
- Final responsive design and accessibility review
- Additional calculation and persistence testing
- Final production deployment validation
- Final project documentation and submission

## Project Status

Week 05: Completed.

Week 06: All five planned features implemented and functionally tested.

Week 07: Planned.

## Academic Information

**Institution:** Brigham Young University-Idaho

**Course:** WDD 330 - Web Frontend Development II

**Project:** Individual Final Project

## Disclaimer

This application is intended for educational and informational purposes only. It does not provide financial or investment advice.
