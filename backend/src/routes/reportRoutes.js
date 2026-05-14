const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/sales', verifyToken, requireRole('admin'), reportController.dailySales);
router.get('/top-products', verifyToken, requireRole('admin'), reportController.topProducts);
router.get('/low-stock', verifyToken, requireRole('admin'), reportController.lowStock);
router.get('/summary', verifyToken, requireRole('admin'), reportController.summary);

module.exports = router;
