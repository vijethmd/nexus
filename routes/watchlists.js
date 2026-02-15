const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getWatchlists, createWatchlist, updateWatchlist, deleteWatchlist,
  addAsset, removeAsset
} = require('../controllers/watchlistController');

router.use(protect);

router.route('/').get(getWatchlists).post(createWatchlist);
router.route('/:id').put(updateWatchlist).delete(deleteWatchlist);
router.post('/:id/assets', addAsset);
router.delete('/:id/assets/:symbol', removeAsset);

module.exports = router;
