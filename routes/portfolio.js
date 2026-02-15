const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getPortfolio, updatePortfolioName, addHolding, updateHolding, removeHolding } = require('../controllers/portfolioController');

router.use(protect);

router.route('/').get(getPortfolio).put(updatePortfolioName);
router.post('/holdings', addHolding);
router.route('/holdings/:symbol').put(updateHolding).delete(removeHolding);

module.exports = router;
