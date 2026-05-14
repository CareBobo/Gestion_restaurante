const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { verifyToken, requireRole } = require('../middleware/auth');

// Públicas - cualquier usuario puede ver el menú
router.get('/', productController.getAll);
router.get('/:id', productController.getById);

// Solo admin puede crear, editar y eliminar productos
router.post('/', verifyToken, requireRole('admin'), productController.create);
router.put('/:id', verifyToken, requireRole('admin'), productController.update);
router.delete('/:id', verifyToken, requireRole('admin'), productController.delete);

module.exports = router;
