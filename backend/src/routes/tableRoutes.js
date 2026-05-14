const express = require('express');
const router = express.Router();
const tableController = require('../controllers/tableController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, tableController.getAll);
router.put('/:id/status', verifyToken, requireRole('waiter', 'admin'), tableController.updateStatus);
router.post('/', verifyToken, requireRole('admin'), tableController.create);

module.exports = router;
