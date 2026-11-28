const express = require('express');
const { getActivity } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

// pehle login (protect), phir role check (RBAC)
router.get('/activity', protect, authorize('admin'), getActivity);

module.exports = router;
