const axios = require('axios');

// Indian stock symbols popular list
const INDIAN_STOCKS = [
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries', exchange: 'NSE' },
  { symbol: 'TCS.NS', name: 'Tata Consultancy Services', exchange: 'NSE' },
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank', exchange: 'NSE' },
  { symbol: 'INFY.NS', name: 'Infosys', exchange: 'NSE' },
  { symbol: 'ICICIBANK.NS', name: 'ICICI Bank', exchange: 'NSE' },
  { symbol: 'HINDUNILVR.NS', name: 'Hindustan Unilever', exchange: 'NSE' },
  { symbol: 'ITC.NS', name: 'ITC Limited', exchange: 'NSE' },
  { symbol: 'SBIN.NS', name: 'State Bank of India', exchange: 'NSE' },
  { symbol: 'BHARTIARTL.NS', name: 'Bharti Airtel', exchange: 'NSE' },
  { symbol: 'KOTAKBANK.NS', name: 'Kotak Mahindra Bank', exchange: 'NSE' },
  { symbol: 'LT.NS', name: 'Larsen & Toubro', exchange: 'NSE' },
  { symbol: 'AXISBANK.NS', name: 'Axis Bank', exchange: 'NSE' },
  { symbol: 'ASIANPAINT.NS', name: 'Asian Paints', exchange: 'NSE' },
  { symbol: 'MARUTI.NS', name: 'Maruti Suzuki', exchange: 'NSE' },
  { symbol: 'WIPRO.NS', name: 'Wipro', exchange: 'NSE' },
  { symbol: 'HCLTECH.NS', name: 'HCL Technologies', exchange: 'NSE' },
  { symbol: 'BAJFINANCE.NS', name: 'Bajaj Finance', exchange: 'NSE' },
  { symbol: 'ULTRACEMCO.NS', name: 'UltraTech Cement', exchange: 'NSE' },
  { symbol: 'ONGC.NS', name: 'ONGC', exchange: 'NSE' },
  { symbol: 'TITAN.NS', name: 'Titan Company', exchange: 'NSE' },
  { symbol: 'NTPC.NS', name: 'NTPC', exchange: 'NSE' },
  { symbol: 'POWERGRID.NS', name: 'Power Grid Corp', exchange: 'NSE' },
  { symbol: 'SUNPHARMA.NS', name: 'Sun Pharmaceutical', exchange: 'NSE' },
  { symbol: 'TECHM.NS', name: 'Tech Mahindra', exchange: 'NSE' },
  { symbol: 'ADANIENT.NS', name: 'Adani Enterprises', exchange: 'NSE' },
];

// Fetch Indian stock quote from Yahoo Finance (free, no key needed)
const fetchYahooQuote = async (symbols) => {
  try {
    const symbolStr = symbols.join(',');
    const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${symbolStr}&fields=regularMarketPrice,regularMarketChangePercent,regularMarketChange,marketCap,regularMarketVolume,regularMarketDayHigh,regularMarketDayLow,shortName,longName`;
    const res = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'application/json',
      },
      timeout: 10000,
    });
    const quotes = res.data?.quoteResponse?.result || [];
    const map = {};
    quotes.forEach(q => {
      map[q.symbol] = {
        symbol: q.symbol,
        name: q.longName || q.shortName || q.symbol,
        price: q.regularMarketPrice,
        change: q.regularMarketChange,
        changePercent: q.regularMarketChangePercent,
        marketCap: q.marketCap,
        volume: q.regularMarketVolume,
        high: q.regularMarketDayHigh,
        low: q.regularMarketDayLow,
        currency: 'INR',
        type: 'stock',
      };
    });
    return map;
  } catch (err) {
    console.error('Yahoo Finance error:', err.message);
    return {};
  }
};

// Fetch crypto from CoinGecko
const fetchCryptoQuotes = async (ids) => {
  try {
    const res = await axios.get('https://api.coingecko.com/api/v3/coins/markets', {
      params: {
        vs_currency: 'inr',
        ids: ids.join(','),
        order: 'market_cap_desc',
        sparkline: false,
        price_change_percentage: '24h',
      },
      timeout: 10000,
    });
    const map = {};
    res.data.forEach(coin => {
      map[coin.id] = {
        symbol: coin.symbol.toUpperCase(),
        name: coin.name,
        price: coin.current_price,
        change: coin.price_change_24h,
        changePercent: coin.price_change_percentage_24h,
        marketCap: coin.market_cap,
        volume: coin.total_volume,
        high: coin.high_24h,
        low: coin.low_24h,
        image: coin.image,
        currency: 'INR',
        type: 'crypto',
      };
    });
    return map;
  } catch (err) {
    console.error('CoinGecko error:', err.message);
    return {};
  }
};

// GET /api/market/quotes?symbols=RELIANCE.NS,TCS.NS
const getQuotes = async (req, res) => {
  try {
    const { symbols } = req.query;
    if (!symbols) return res.status(400).json({ message: 'symbols param required' });
    const list = symbols.split(',').map(s => s.trim()).filter(Boolean);
    const stockSymbols = list.filter(s => s.includes('.NS') || s.includes('.BO'));
    const data = await fetchYahooQuote(stockSymbols);
    res.json(data);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/market/crypto?ids=bitcoin,ethereum
const getCryptoQuotes = async (req, res) => {
  try {
    const { ids } = req.query;
    if (!ids) return res.status(400).json({ message: 'ids param required' });
    const list = ids.split(',').map(s => s.trim()).filter(Boolean);
    const data = await fetchCryptoQuotes(list);
    res.json(data);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/market/indian-stocks - returns top Indian stocks with live prices
const getIndianStocks = async (req, res) => {
  try {
    const symbols = INDIAN_STOCKS.map(s => s.symbol);
    const quotes = await fetchYahooQuote(symbols);
    const result = INDIAN_STOCKS.map(stock => ({
      ...stock,
      ...(quotes[stock.symbol] || {}),
    })).filter(s => s.price);
    res.json(result);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/market/trending-crypto
const getTrendingCrypto = async (req, res) => {
  try {
    const trendRes = await axios.get('https://api.coingecko.com/api/v3/search/trending', { timeout: 10000 });
    const ids = trendRes.data.coins.slice(0, 6).map(c => c.item.id);
    const quotes = await fetchCryptoQuotes(ids);
    const result = trendRes.data.coins.slice(0, 6).map(c => ({
      id: c.item.id,
      symbol: c.item.symbol.toUpperCase(),
      name: c.item.name,
      image: c.item.large,
      rank: c.item.market_cap_rank,
      ...(quotes[c.item.id] || {}),
    }));
    res.json(result);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/market/search?q=reliance
const searchMarket = async (req, res) => {
  try {
    const { q, type } = req.query;
    if (!q) return res.status(400).json({ message: 'q param required' });

    const results = [];

    // Search Indian stocks locally
    if (!type || type === 'stock') {
      const matched = INDIAN_STOCKS.filter(s =>
        s.name.toLowerCase().includes(q.toLowerCase()) ||
        s.symbol.toLowerCase().includes(q.toLowerCase())
      ).slice(0, 6);

      if (matched.length > 0) {
        const quotes = await fetchYahooQuote(matched.map(m => m.symbol));
        matched.forEach(s => results.push({ ...s, ...(quotes[s.symbol] || {}), type: 'stock' }));
      }
    }

    // Search crypto via CoinGecko
    if (!type || type === 'crypto') {
      const cgRes = await axios.get(`https://api.coingecko.com/api/v3/search?query=${q}`, { timeout: 10000 });
      const cryptos = cgRes.data.coins.slice(0, 6).map(c => ({
        id: c.id,
        symbol: c.symbol.toUpperCase(),
        name: c.name,
        image: c.thumb,
        type: 'crypto',
        exchange: 'Crypto',
      }));
      results.push(...cryptos);
    }

    res.json(results);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getQuotes, getCryptoQuotes, getIndianStocks, getTrendingCrypto, searchMarket };
