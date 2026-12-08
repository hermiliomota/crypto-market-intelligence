const priceFormatter = new Intl.NumberFormat("en-US", {
  maximumSignificantDigits: 8,
});

export function drawPriceChart(canvas, candles) {
  const context = canvas.getContext("2d");

  if (!context) return;

  const width = Math.max(1, canvas.clientWidth);
  const height = Math.max(1, canvas.clientHeight);
  const ratio = window.devicePixelRatio || 1;

  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);

  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);

  const validCandles = candles.filter(
    (candle) => Number.isFinite(candle.close) && Number.isFinite(candle.time)
  );

  if (validCandles.length < 2) {
    return;
  }

  const prices = validCandles.map((candle) => candle.close);

  const minimum = Math.min(...prices);
  const maximum = Math.max(...prices);

  const padding = Math.max(
    (maximum - minimum) * 0.1,
    maximum * 0.0001,
    0.000000000001
  );

  const lowerBound = Math.max(0, minimum - padding);
  const upperBound = maximum + padding;
  const range = upperBound - lowerBound;

  const margin = {
    top: 20,
    right: 12,
    bottom: 35,
    left: 88,
  };

  const chartWidth = Math.max(1, width - margin.left - margin.right);

  const chartHeight = Math.max(1, height - margin.top - margin.bottom);

  function getX(index) {
    return margin.left + (index / (prices.length - 1)) * chartWidth;
  }

  function getY(price) {
    return margin.top + ((upperBound - price) / range) * chartHeight;
  }

  context.font = "11px monospace";
  context.lineWidth = 1;

  // Horizontal grid and price labels.

  for (let index = 0; index <= 4; index++) {
    const value = upperBound - (range / 4) * index;
    const y = getY(value);

    context.strokeStyle = "#263449";
    context.setLineDash([4, 4]);

    context.beginPath();
    context.moveTo(margin.left, y);
    context.lineTo(width - margin.right, y);
    context.stroke();

    context.fillStyle = "#94A3B8";
    context.textAlign = "right";
    context.textBaseline = "middle";

    context.fillText(
      priceFormatter.format(value),
      margin.left - 8,
      y,
      margin.left - 12
    );
  }

  context.setLineDash([]);

  // Gradient below the price line.

  const gradient = context.createLinearGradient(
    0,
    margin.top,
    0,
    margin.top + chartHeight
  );

  gradient.addColorStop(0, "rgba(56, 189, 248, 0.25)");
  gradient.addColorStop(1, "rgba(56, 189, 248, 0)");

  context.beginPath();

  prices.forEach((price, index) => {
    const x = getX(index);
    const y = getY(price);

    if (index === 0) {
      context.moveTo(x, y);
    } else {
      context.lineTo(x, y);
    }
  });

  context.lineTo(getX(prices.length - 1), margin.top + chartHeight);

  context.lineTo(getX(0), margin.top + chartHeight);

  context.closePath();
  context.fillStyle = gradient;
  context.fill();

  // Historical closing price line.

  context.beginPath();
  context.strokeStyle = "#38BDF8";
  context.lineWidth = 2;
  context.lineJoin = "round";

  prices.forEach((price, index) => {
    const x = getX(index);
    const y = getY(price);

    if (index === 0) {
      context.moveTo(x, y);
    } else {
      context.lineTo(x, y);
    }
  });

  context.stroke();

  // Time axis labels.

  const labelCount = Math.min(width < 500 ? 3 : 6, validCandles.length);

  const firstTime = validCandles[0].time;
  const lastTime = validCandles[validCandles.length - 1].time;

  const shortPeriod = lastTime - firstTime <= 86400000;

  const dateFormatter = new Intl.DateTimeFormat(
    "en-GB",
    shortPeriod
      ? {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "UTC",
        }
      : {
          day: "2-digit",
          month: "short",
          timeZone: "UTC",
        }
  );

  context.fillStyle = "#94A3B8";
  context.textBaseline = "top";

  for (let index = 0; index < labelCount; index++) {
    const candleIndex = Math.round(
      (index / (labelCount - 1)) * (validCandles.length - 1)
    );

    context.textAlign =
      index === 0 ? "left" : index === labelCount - 1 ? "right" : "center";

    context.fillText(
      dateFormatter.format(new Date(validCandles[candleIndex].time)),
      getX(candleIndex),
      height - margin.bottom + 12
    );
  }
}
