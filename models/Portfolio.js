const mongoose = require('mongoose');

const holdingSchema = new mongoose.Schema({
  symbol: { type: String, required: true, uppercase: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['stock', 'crypto'], required: true },
  exchange: { type: String, default: 'NSE' },
  quantity: { type: Number, required: true, min: 0 },
  avgBuyPrice: { type: Number, required: true, min: 0 },
  addedAt: { type: Date, default: Date.now },
});

const portfolioSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: { type: String, default: 'My Portfolio' },
  holdings: [holdingSchema],
}, { timestamps: true });

module.exports = mongoose.model('Portfolio', portfolioSchema);
