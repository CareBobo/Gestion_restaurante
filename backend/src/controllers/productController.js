const db = require('../config/db');

// Obtener todos los productos del menú
exports.getAll = async (req, res) => {
    try {
        const [products] = await db.execute('SELECT * FROM products ORDER BY category, name');
        res.json(products);
    } catch (error) {
        console.error('Error al obtener productos:', error);
        res.status(500).json({ message: 'Error al obtener el menú' });
    }
};

// Obtener un producto por ID
exports.getById = async (req, res) => {
    try {
        const [products] = await db.execute('SELECT * FROM products WHERE id = ?', [req.params.id]);
        if (products.length === 0) return res.status(404).json({ message: 'Producto no encontrado' });
        res.json(products[0]);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener producto' });
    }
};

// Crear un producto (solo admin)
exports.create = async (req, res) => {
    try {
        const { name, description, price, image_url, category, stock } = req.body;
        if (!name || !price) return res.status(400).json({ message: 'Nombre y precio son obligatorios' });

        const [result] = await db.execute(
            'INSERT INTO products (name, description, price, image_url, category, stock) VALUES (?, ?, ?, ?, ?, ?)',
            [name, description || '', price, image_url || '', category || 'General', stock || 0]
        );
        res.status(201).json({ message: 'Producto creado', productId: result.insertId });
    } catch (error) {
        console.error('Error al crear producto:', error);
        res.status(500).json({ message: 'Error al crear producto' });
    }
};

// Actualizar un producto (solo admin)
exports.update = async (req, res) => {
    try {
        const { name, description, price, image_url, category, stock } = req.body;
        await db.execute(
            'UPDATE products SET name = ?, description = ?, price = ?, image_url = ?, category = ?, stock = ? WHERE id = ?',
            [name, description, price, image_url, category, stock, req.params.id]
        );
        res.json({ message: 'Producto actualizado' });
    } catch (error) {
        res.status(500).json({ message: 'Error al actualizar producto' });
    }
};

// Eliminar un producto (solo admin)
exports.delete = async (req, res) => {
    try {
        await db.execute('DELETE FROM products WHERE id = ?', [req.params.id]);
        res.json({ message: 'Producto eliminado' });
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar producto' });
    }
};
