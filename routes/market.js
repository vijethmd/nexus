const express = require('express');
const router = express.Router();
const { getQuotes, getCryptoQuotes, getIndianStocks, getTrendingCrypto, searchMarket } = require('../controllers/marketController');

router.get('/quotes', getQuotes);
router.get('/crypto', getCryptoQuotes);
router.get('/indian-stocks', getIndianStocks);
router.get('/trending-crypto', getTrendingCrypto);
router.get('/search', searchMarket);

module.exports = router;
