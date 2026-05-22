const express = require('express');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const reportController = require('../controllers/reportController');

const router = express.Router();

router.get('/dashboard', authenticate, reportController.dashboardMetrics);
router.get('/daily-usage', authenticate, reportController.dailyUsageReport);
router.get('/farmer-summary', authenticate, reportController.farmerSummary);
router.get('/payment-summary', authenticate, reportController.paymentSummary);
router.get('/pending-requests', authenticate, reportController.pendingApprovals);

module.exports = router;
