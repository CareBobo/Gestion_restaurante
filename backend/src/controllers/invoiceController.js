const db = require('../config/db');

// Generar factura electrónica para un pedido
exports.generate = async (req, res) => {
    try {
        const { order_id, tip_percentage } = req.body;

        // Obtener el pedido
        const [orders] = await db.execute('SELECT * FROM orders WHERE id = ?', [order_id]);
        if (orders.length === 0) return res.status(404).json({ message: 'Pedido no encontrado' });

        const order = orders[0];
        const subtotal = parseFloat(order.total);
        const taxes = parseFloat((subtotal * 0.19).toFixed(2)); // IVA 19% Colombia
        const tip = parseFloat(((tip_percentage || 10) / 100 * subtotal).toFixed(2)); // Propina sugerida 10%
        const total = parseFloat((subtotal + taxes + tip).toFixed(2));

        // Verificar si ya existe factura para este pedido
        const [existingInvoice] = await db.execute('SELECT id FROM invoices WHERE order_id = ?', [order_id]);
        if (existingInvoice.length > 0) {
            return res.status(400).json({ message: 'Ya existe una factura para este pedido' });
        }

        const [result] = await db.execute(
            'INSERT INTO invoices (order_id, subtotal, taxes, tip, total) VALUES (?, ?, ?, ?, ?)',
            [order_id, subtotal, taxes, tip, total]
        );

        // Marcar pedido como pagado
        await db.execute("UPDATE orders SET status = 'paid' WHERE id = ?", [order_id]);

        // Liberar mesa
        if (order.table_id) {
            await db.execute("UPDATE restaurant_tables SET status = 'available' WHERE id = ?", [order.table_id]);
        }

        res.status(201).json({
            message: 'Factura generada exitosamente',
            invoice: {
                id: result.insertId,
                order_id,
                subtotal,
                taxes,
                tip,
                total
            }
        });
    } catch (error) {
        console.error('Error al generar factura:', error);
        res.status(500).json({ message: 'Error al generar factura' });
    }
};

// Obtener factura por ID de pedido
exports.getByOrder = async (req, res) => {
    try {
        const [invoices] = await db.execute(
            `SELECT i.*, o.user_id, u.name AS client_name, o.table_id, rt.number AS table_number
             FROM invoices i
             JOIN orders o ON i.order_id = o.id
             LEFT JOIN users u ON o.user_id = u.id
             LEFT JOIN restaurant_tables rt ON o.table_id = rt.id
             WHERE i.order_id = ?`,
            [req.params.orderId]
        );
        if (invoices.length === 0) return res.status(404).json({ message: 'Factura no encontrada' });

        // Obtener items del pedido
        const [items] = await db.execute(
            `SELECT oi.*, p.name AS product_name 
             FROM order_items oi 
             JOIN products p ON oi.product_id = p.id 
             WHERE oi.order_id = ?`,
            [req.params.orderId]
        );

        res.json({ ...invoices[0], items });
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener factura' });
    }
};

// Obtener todas las facturas (admin)
exports.getAll = async (req, res) => {
    try {
        const [invoices] = await db.execute(
            `SELECT i.*, u.name AS client_name, rt.number AS table_number
             FROM invoices i
             JOIN orders o ON i.order_id = o.id
             LEFT JOIN users u ON o.user_id = u.id
             LEFT JOIN restaurant_tables rt ON o.table_id = rt.id
             ORDER BY i.created_at DESC`
        );
        res.json(invoices);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener facturas' });
    }
};
