const express = require('express');
const fetch = require('node-fetch');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static('public'));

// Funding Rate
app.get('/api/funding', async (req, res) => {
  try {
    const resp = await fetch('https://fapi.binance.com/fapi/v1/fundingRate?symbol=BTCUSDT&limit=1');
    const data = await resp.json();
    res.json({ fundingRate: parseFloat(data[0].fundingRate) * 100 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// RSI
app.get('/api/rsi', async (req, res) => {
  try {
    const resp = await fetch('https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=4h&limit=100');
    const data = await resp.json();
    const closes = data.map(c => parseFloat(c[4]));
    const period = 14;
    let gains = 0, losses = 0;
    for (let i = 1; i <= period; i++) {
      const diff = closes[i] - closes[i - 1];
      if (diff >= 0) gains += diff; else losses -= diff;
    }
    let avgGain = gains / period;
    let avgLoss = losses / period;
    let rs = avgGain / avgLoss;
    let rsi = 100 - (100 / (1 + rs));
    res.json({ rsi });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Liquidazioni
app.get('/api/liquidations', async (req, res) => {
  try {
    const resp = await fetch('https://api.bybit.com/v5/market/liquidation?category=linear&symbol=BTCUSDT&limit=10');
    const data = await resp.json();
    let longLiq = 0, shortLiq = 0;
    data.result.list.forEach(liq => {
      if (liq.side === "Buy") shortLiq += parseFloat(liq.qty);
      else longLiq += parseFloat(liq.qty);
    });
    res.json({ longLiq, shortLiq });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Open Interest
app.get('/api/oi', async (req, res) => {
  try {
    const resp = await fetch('https://fapi.binance.com/futures/data/openInterestHist?symbol=BTCUSDT&period=5m&limit=1');
    const data = await resp.json();
    res.json({ openInterest: parseFloat(data[0].sumOpenInterestValue) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Fear & Greed Index
app.get('/api/feargreed', async (req, res) => {
  try {
    const resp = await fetch('https://api.alternative.me/fng/');
    const data = await resp.json();
    res.json({ value: parseInt(data.data[0].value), classification: data.data[0].value_classification });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
