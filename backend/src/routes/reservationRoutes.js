const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/', verifyToken, reservationController.create);
router.get('/mine', verifyToken, reservationController.getMyReservations);
router.get('/', verifyToken, requireRole('admin', 'waiter'), reservationController.getAll);
router.put('/:id/cancel', verifyToken, reservationController.cancel);

module.exports = router;
