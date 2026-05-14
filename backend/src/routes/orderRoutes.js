const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/', verifyToken, orderController.create);
router.get('/', verifyToken, requireRole('admin', 'waiter'), orderController.getAll);
router.get('/:id', verifyToken, orderController.getById);
router.put('/:id/status', verifyToken, requireRole('admin', 'waiter'), orderController.updateStatus);

module.exports = router;
