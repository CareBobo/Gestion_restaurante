const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/', verifyToken, invoiceController.generate);
router.get('/order/:orderId', verifyToken, invoiceController.getByOrder);
router.get('/', verifyToken, requireRole('admin'), invoiceController.getAll);

module.exports = router;
