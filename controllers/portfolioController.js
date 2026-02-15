const Portfolio = require('../models/Portfolio');

// GET portfolio
const getPortfolio = async (req, res) => {
  try {
    let portfolio = await Portfolio.findOne({ user: req.user._id });
    if (!portfolio) portfolio = await Portfolio.create({ user: req.user._id, holdings: [] });
    res.json(portfolio);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// PUT rename portfolio
const updatePortfolioName = async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ user: req.user._id });
    if (!portfolio) return res.status(404).json({ message: 'Portfolio not found' });
    if (req.body.name) portfolio.name = req.body.name;
    await portfolio.save();
    res.json(portfolio);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST add holding
const addHolding = async (req, res) => {
  try {
    const { symbol, name, type, exchange, quantity, avgBuyPrice } = req.body;
    if (!symbol || !name || !type || !quantity || !avgBuyPrice)
      return res.status(400).json({ message: 'All fields required: symbol, name, type, quantity, avgBuyPrice' });

    let portfolio = await Portfolio.findOne({ user: req.user._id });
    if (!portfolio) portfolio = await Portfolio.create({ user: req.user._id, holdings: [] });

    const existing = portfolio.holdings.find(h => h.symbol === symbol.toUpperCase());
    if (existing) {
      // Average down/up: recalculate average price
      const totalQty = existing.quantity + Number(quantity);
      existing.avgBuyPrice = ((existing.avgBuyPrice * existing.quantity) + (avgBuyPrice * quantity)) / totalQty;
      existing.quantity = totalQty;
    } else {
      portfolio.holdings.push({ symbol: symbol.toUpperCase(), name, type, exchange: exchange || 'NSE', quantity: Number(quantity), avgBuyPrice: Number(avgBuyPrice) });
    }
    await portfolio.save();
    res.json(portfolio);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// PUT update holding
const updateHolding = async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ user: req.user._id });
    if (!portfolio) return res.status(404).json({ message: 'Portfolio not found' });
    const holding = portfolio.holdings.find(h => h.symbol === req.params.symbol.toUpperCase());
    if (!holding) return res.status(404).json({ message: 'Holding not found' });
    if (req.body.quantity !== undefined) holding.quantity = Number(req.body.quantity);
    if (req.body.avgBuyPrice !== undefined) holding.avgBuyPrice = Number(req.body.avgBuyPrice);
    await portfolio.save();
    res.json(portfolio);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// DELETE remove holding
const removeHolding = async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ user: req.user._id });
    if (!portfolio) return res.status(404).json({ message: 'Portfolio not found' });
    portfolio.holdings = portfolio.holdings.filter(h => h.symbol !== req.params.symbol.toUpperCase());
    await portfolio.save();
    res.json(portfolio);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getPortfolio, updatePortfolioName, addHolding, updateHolding, removeHolding };
