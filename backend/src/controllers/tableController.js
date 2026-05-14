const db = require('../config/db');

// Obtener todas las mesas
exports.getAll = async (req, res) => {
    try {
        const [tables] = await db.execute('SELECT * FROM restaurant_tables ORDER BY number');
        res.json(tables);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener mesas' });
    }
};

// Actualizar estado de una mesa
exports.updateStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!['available', 'reserved', 'occupied'].includes(status)) {
            return res.status(400).json({ message: 'Estado inválido' });
        }
        await db.execute('UPDATE restaurant_tables SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ message: 'Estado de mesa actualizado' });
    } catch (error) {
        res.status(500).json({ message: 'Error al actualizar mesa' });
    }
};

// Crear mesa (solo admin)
exports.create = async (req, res) => {
    try {
        const { number, capacity } = req.body;
        const [result] = await db.execute(
            'INSERT INTO restaurant_tables (number, capacity) VALUES (?, ?)',
            [number, capacity]
        );
        res.status(201).json({ message: 'Mesa creada', tableId: result.insertId });
    } catch (error) {
        res.status(500).json({ message: 'Error al crear mesa' });
    }
};
