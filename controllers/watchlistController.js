const Watchlist = require('../models/Watchlist');

// GET all watchlists for user
const getWatchlists = async (req, res) => {
  try {
    const lists = await Watchlist.find({ user: req.user._id }).sort({ createdAt: 1 });
    res.json(lists);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST create new watchlist
const createWatchlist = async (req, res) => {
  try {
    const { name, color } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });
    const exists = await Watchlist.findOne({ user: req.user._id, name });
    if (exists) return res.status(400).json({ message: 'Watchlist with this name already exists' });
    const list = await Watchlist.create({ user: req.user._id, name, color: color || '#00d4ff', assets: [] });
    res.status(201).json(list);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// PUT rename/recolor watchlist
const updateWatchlist = async (req, res) => {
  try {
    const list = await Watchlist.findOne({ _id: req.params.id, user: req.user._id });
    if (!list) return res.status(404).json({ message: 'Watchlist not found' });
    if (req.body.name) list.name = req.body.name;
    if (req.body.color) list.color = req.body.color;
    await list.save();
    res.json(list);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// DELETE watchlist
const deleteWatchlist = async (req, res) => {
  try {
    const list = await Watchlist.findOne({ _id: req.params.id, user: req.user._id });
    if (!list) return res.status(404).json({ message: 'Watchlist not found' });
    await list.deleteOne();
    res.json({ message: 'Watchlist deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST add asset to watchlist
const addAsset = async (req, res) => {
  try {
    const list = await Watchlist.findOne({ _id: req.params.id, user: req.user._id });
    if (!list) return res.status(404).json({ message: 'Watchlist not found' });
    const { symbol, name, type, exchange } = req.body;
    if (!symbol || !name || !type) return res.status(400).json({ message: 'symbol, name, type required' });
    const already = list.assets.find(a => a.symbol === symbol.toUpperCase());
    if (already) return res.status(400).json({ message: 'Asset already in this watchlist' });
    list.assets.push({ symbol: symbol.toUpperCase(), name, type, exchange: exchange || 'NSE' });
    await list.save();
    res.json(list);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// DELETE remove asset from watchlist
const removeAsset = async (req, res) => {
  try {
    const list = await Watchlist.findOne({ _id: req.params.id, user: req.user._id });
    if (!list) return res.status(404).json({ message: 'Watchlist not found' });
    list.assets = list.assets.filter(a => a.symbol !== req.params.symbol.toUpperCase());
    await list.save();
    res.json(list);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getWatchlists, createWatchlist, updateWatchlist, deleteWatchlist, addAsset, removeAsset };
