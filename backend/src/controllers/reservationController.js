const db = require('../config/db');

// Crear una reserva
exports.create = async (req, res) => {
    try {
        const { table_id, reservation_date, reservation_time } = req.body;
        const user_id = req.user.id;

        // Verificar disponibilidad de la mesa en esa fecha/hora
        const [existing] = await db.execute(
            `SELECT id FROM reservations 
             WHERE table_id = ? AND reservation_date = ? AND reservation_time = ? AND status != 'cancelled'`,
            [table_id, reservation_date, reservation_time]
        );
        if (existing.length > 0) {
            return res.status(400).json({ message: 'Mesa no disponible en ese horario' });
        }

        const [result] = await db.execute(
            'INSERT INTO reservations (user_id, table_id, reservation_date, reservation_time) VALUES (?, ?, ?, ?)',
            [user_id, table_id, reservation_date, reservation_time]
        );

        // Actualizar estado de la mesa a reservada
        await db.execute('UPDATE restaurant_tables SET status = ? WHERE id = ?', ['reserved', table_id]);

        res.status(201).json({ message: 'Reserva creada exitosamente', reservationId: result.insertId });
    } catch (error) {
        console.error('Error al crear reserva:', error);
        res.status(500).json({ message: 'Error al crear reserva' });
    }
};

// Obtener reservas del usuario actual
exports.getMyReservations = async (req, res) => {
    try {
        const [reservations] = await db.execute(
            `SELECT r.*, rt.number AS table_number, rt.capacity
             FROM reservations r 
             JOIN restaurant_tables rt ON r.table_id = rt.id 
             WHERE r.user_id = ? ORDER BY r.reservation_date DESC`,
            [req.user.id]
        );
        res.json(reservations);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener reservas' });
    }
};

// Obtener todas las reservas (admin/mesero)
exports.getAll = async (req, res) => {
    try {
        const [reservations] = await db.execute(
            `SELECT r.*, u.name AS user_name, rt.number AS table_number 
             FROM reservations r 
             JOIN users u ON r.user_id = u.id 
             JOIN restaurant_tables rt ON r.table_id = rt.id 
             ORDER BY r.reservation_date DESC`
        );
        res.json(reservations);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener reservas' });
    }
};

// Cancelar reserva
exports.cancel = async (req, res) => {
    try {
        const [reservation] = await db.execute('SELECT * FROM reservations WHERE id = ?', [req.params.id]);
        if (reservation.length === 0) return res.status(404).json({ message: 'Reserva no encontrada' });

        await db.execute("UPDATE reservations SET status = 'cancelled' WHERE id = ?", [req.params.id]);
        await db.execute("UPDATE restaurant_tables SET status = 'available' WHERE id = ?", [reservation[0].table_id]);

        res.json({ message: 'Reserva cancelada' });
    } catch (error) {
        res.status(500).json({ message: 'Error al cancelar reserva' });
    }
};
