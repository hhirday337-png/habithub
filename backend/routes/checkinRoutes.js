const express = require('express');
const { createCheckIn, getTodayCheckIns, deleteCheckIn } = require('../controllers/checkinController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', createCheckIn);
router.get('/today', getTodayCheckIns);
router.delete('/:id', deleteCheckIn);

module.exports = router;
