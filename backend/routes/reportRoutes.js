const express = require('express');
const { weeklyReport, monthlyReport } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/weekly', weeklyReport);
router.get('/monthly', monthlyReport);

module.exports = router;
