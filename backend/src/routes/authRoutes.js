const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/users', verifyToken, requireRole('admin'), authController.getAllUsers);
router.put('/users/:id', verifyToken, requireRole('admin'), authController.updateUser);
router.delete('/users/:id', verifyToken, requireRole('admin'), authController.deleteUser);

module.exports = router;
